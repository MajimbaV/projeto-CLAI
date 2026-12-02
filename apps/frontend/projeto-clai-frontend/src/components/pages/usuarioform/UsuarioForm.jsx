import { useState } from "react";
import { USUARIO_ROLES } from "../../../constants/usuarioRoles";
import "../../forms/FormControls.css";
import "./UsuarioForm.css";

const FORM_DATA_VAZIO = {
  usuarioNome: "",
  usuarioEmail: "",
  usuarioSenha: "",
  roles: [],
};

const CAMPOS_FORMULARIO = [
  "usuarioNome",
  "usuarioEmail",
  "usuarioSenha",
  "roles",
];

const MENSAGENS_ERRO_API = {
  usuarioNome: "Não foi possível validar o nome informado.",
  usuarioEmail: "Não foi possível validar o e-mail informado.",
  usuarioSenha: "A senha não atende aos requisitos.",
  roles: "Selecione ao menos um papel válido.",
};

function validarCampo(campo, valor) {
  switch (campo) {
    case "usuarioNome": {
      const nome = String(valor ?? "").trim();

      if (!nome) {
        return "O nome é obrigatório.";
      }

      if (nome.length > 100) {
        return "O nome deve ter no máximo 100 caracteres.";
      }

      return "";
    }

    case "usuarioEmail": {
      const email = String(valor ?? "").trim();

      if (!email) {
        return "O e-mail é obrigatório.";
      }

      if (email.length > 100) {
        return "O e-mail deve ter no máximo 100 caracteres.";
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return "Informe um e-mail válido.";
      }

      return "";
    }

    case "usuarioSenha": {
      const senha = String(valor ?? "");

      if (!senha) {
        return "A senha é obrigatória.";
      }

      if (senha.length < 8) {
        return "A senha deve ter pelo menos 8 caracteres.";
      }

      return "";
    }

    case "roles": {
      const rolesValidas = Array.isArray(valor)
        ? valor.filter((role) =>
            USUARIO_ROLES.some((opcao) => opcao.value === role),
          )
        : [];

      return rolesValidas.length > 0
        ? ""
        : "Selecione pelo menos um papel.";
    }

    default:
      return "";
  }
}

function validarFormulario(formData) {
  return CAMPOS_FORMULARIO.reduce((erros, campo) => {
    const erro = validarCampo(campo, formData[campo]);

    if (erro) {
      erros[campo] = erro;
    }

    return erros;
  }, {});
}

function obterErrosApi(error) {
  if (error?.response?.status === 409) {
    return {
      usuarioEmail: "Este e-mail já está cadastrado.",
    };
  }

  const invalidFields = error?.response?.data?.invalidFields;

  if (!invalidFields || typeof invalidFields !== "object") {
    return {};
  }

  return Object.entries(invalidFields).reduce((erros, [campo, mensagem]) => {
    if (!CAMPOS_FORMULARIO.includes(campo)) {
      return erros;
    }

    if (campo === "usuarioSenha") {
      erros[campo] = MENSAGENS_ERRO_API.usuarioSenha;
      return erros;
    }

    erros[campo] =
      typeof mensagem === "string" && mensagem.trim()
        ? mensagem
        : MENSAGENS_ERRO_API[campo];
    return erros;
  }, {});
}

function obterMensagemErro(error, errosApi) {
  if (error?.response?.status === 409) {
    return null;
  }

  if (!error?.response) {
    return "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.";
  }

  if (Object.keys(errosApi).length > 0) {
    return null;
  }

  return "Não foi possível cadastrar o usuário. Verifique os dados e tente novamente.";
}

function UsuarioForm({ onSubmit, onSuccess, onCancel, isPending = false }) {
  const [formData, setFormData] = useState(() => ({
    ...FORM_DATA_VAZIO,
    roles: [],
  }));
  const [erros, setErros] = useState({});
  const [camposTocados, setCamposTocados] = useState({});
  const [mensagemErro, setMensagemErro] = useState("");

  function atualizarCampo(campo, valor) {
    setFormData((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));
    setMensagemErro("");
    setErros((anteriores) => {
      const proximos = { ...anteriores };

      if (camposTocados[campo]) {
        proximos[campo] = validarCampo(campo, valor);
      } else {
        delete proximos[campo];
      }

      return proximos;
    });
  }

  function handleChange(event) {
    const { name, value } = event.target;
    atualizarCampo(name, value);
  }

  function handleBlur(event) {
    const { name, value } = event.target;

    setCamposTocados((anteriores) => ({
      ...anteriores,
      [name]: true,
    }));
    setErros((anteriores) => ({
      ...anteriores,
      [name]: validarCampo(name, value),
    }));
  }

  function handleRoleChange(roleValue) {
    const rolesAtuais = formData.roles;
    const novasRoles = rolesAtuais.includes(roleValue)
      ? rolesAtuais.filter((role) => role !== roleValue)
      : [...rolesAtuais, roleValue];

    setFormData((anterior) => ({
      ...anterior,
      roles: novasRoles,
    }));
    setMensagemErro("");
    setCamposTocados((anteriores) => ({
      ...anteriores,
      roles: true,
    }));
    setErros((anteriores) => ({
      ...anteriores,
      roles: validarCampo("roles", novasRoles),
    }));
  }

  function handleRoleBlur() {
    setCamposTocados((anteriores) => ({
      ...anteriores,
      roles: true,
    }));
    setErros((anteriores) => ({
      ...anteriores,
      roles: validarCampo("roles", formData.roles),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const errosValidacao = validarFormulario(formData);
    setErros(errosValidacao);
    setCamposTocados(
      CAMPOS_FORMULARIO.reduce((campos, campo) => {
        campos[campo] = true;
        return campos;
      }, {}),
    );

    if (Object.keys(errosValidacao).length > 0 || !onSubmit || isPending) {
      return;
    }

    setMensagemErro("");

    const payload = {
      usuarioEmail: formData.usuarioEmail.trim(),
      usuarioSenha: formData.usuarioSenha,
      usuarioNome: formData.usuarioNome.trim(),
      roles: formData.roles.filter((role) =>
        USUARIO_ROLES.some((opcao) => opcao.value === role),
      ),
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      const errosApi = obterErrosApi(error);
      setErros((anteriores) => ({
        ...anteriores,
        ...errosApi,
      }));
      setMensagemErro(obterMensagemErro(error, errosApi));
      return;
    }

    setFormData({
      ...FORM_DATA_VAZIO,
      roles: [],
    });
    setErros({});
    setCamposTocados({});
    setMensagemErro("");
    onSuccess?.();
  }

  return (
    <div className="usuario-form-body">
      <div className="usuario-form-header">
        <h1 className="usuario-form-title">Cadastrar usuário</h1>
        <span className="usuario-form-required-note">* Campos obrigatórios</span>
      </div>

      <form className="usuario-form" onSubmit={handleSubmit} noValidate>
        {mensagemErro && (
          <div className="usuario-form-error-banner" role="alert">
            {mensagemErro}
          </div>
        )}

        <div className="usuario-form-row">
          <div className="clai-field usuario-form-field">
            <label htmlFor="usuarioNome">
              Nome <span className="usuario-form-required">*</span>
            </label>
            <input
              id="usuarioNome"
              name="usuarioNome"
              type="text"
              value={formData.usuarioNome}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Ex.: Maria Silva"
              maxLength={100}
              autoComplete="name"
              required
              disabled={isPending}
              aria-invalid={Boolean(erros.usuarioNome)}
              aria-describedby={
                erros.usuarioNome ? "usuarioNome-error" : undefined
              }
            />
            {erros.usuarioNome && (
              <span
                className="usuario-form-field-error"
                id="usuarioNome-error"
              >
                {erros.usuarioNome}
              </span>
            )}
          </div>

          <div className="clai-field usuario-form-field">
            <label htmlFor="usuarioEmail">
              E-mail <span className="usuario-form-required">*</span>
            </label>
            <input
              id="usuarioEmail"
              name="usuarioEmail"
              type="email"
              value={formData.usuarioEmail}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Ex.: usuario@ifpb.edu.br"
              maxLength={100}
              autoComplete="email"
              required
              disabled={isPending}
              aria-invalid={Boolean(erros.usuarioEmail)}
              aria-describedby={
                erros.usuarioEmail ? "usuarioEmail-error" : undefined
              }
            />
            {erros.usuarioEmail && (
              <span
                className="usuario-form-field-error"
                id="usuarioEmail-error"
              >
                {erros.usuarioEmail}
              </span>
            )}
          </div>
        </div>

        <div className="clai-field usuario-form-field">
          <label htmlFor="usuarioSenha">
            Senha <span className="usuario-form-required">*</span>
          </label>
          <input
            id="usuarioSenha"
            name="usuarioSenha"
            type="password"
            value={formData.usuarioSenha}
            onChange={handleChange}
            onBlur={handleBlur}
            autoComplete="new-password"
            required
            disabled={isPending}
            aria-invalid={Boolean(erros.usuarioSenha)}
            aria-describedby={
              erros.usuarioSenha ? "usuarioSenha-error" : undefined
            }
          />
          {erros.usuarioSenha && (
            <span
              className="usuario-form-field-error"
              id="usuarioSenha-error"
            >
              {erros.usuarioSenha}
            </span>
          )}
        </div>

        <fieldset
          className="usuario-form-roles"
          disabled={isPending}
          aria-invalid={Boolean(erros.roles)}
          aria-describedby={erros.roles ? "usuarioRoles-error" : undefined}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              handleRoleBlur();
            }
          }}
        >
          <legend>
            Papéis de acesso <span className="usuario-form-required">*</span>
          </legend>
          <p className="usuario-form-roles-intro">
            Selecione um ou mais papéis para este usuário.
          </p>

          <div className="usuario-form-role-options">
            {USUARIO_ROLES.map((role) => {
              const checkboxId = `usuario-role-${role.value}`;
              const descriptionId = `${checkboxId}-description`;

              return (
                <label
                  className={`usuario-form-role-option ${
                    formData.roles.includes(role.value)
                      ? "usuario-form-role-option-selected"
                      : ""
                  }`}
                  htmlFor={checkboxId}
                  key={role.value}
                >
                  <input
                    id={checkboxId}
                    type="checkbox"
                    name="roles"
                    value={role.value}
                    checked={formData.roles.includes(role.value)}
                    onChange={() => handleRoleChange(role.value)}
                    aria-describedby={descriptionId}
                    aria-invalid={Boolean(erros.roles)}
                  />
                  <span className="usuario-form-role-copy">
                    <span className="usuario-form-role-label">{role.label}</span>
                    <span
                      className="usuario-form-role-description"
                      id={descriptionId}
                    >
                      {role.description}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>

          {erros.roles && (
            <span className="usuario-form-field-error" id="usuarioRoles-error">
              {erros.roles}
            </span>
          )}
        </fieldset>

        <div className="usuario-form-actions">
          <button
            type="button"
            className="usuario-form-btn-cancel"
            onClick={onCancel}
            disabled={isPending}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="usuario-form-btn-submit"
            disabled={isPending}
          >
            {isPending ? "Cadastrando..." : "Cadastrar usuário"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default UsuarioForm;
