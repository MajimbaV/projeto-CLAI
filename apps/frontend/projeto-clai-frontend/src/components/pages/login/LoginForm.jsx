import { useEffect, useRef, useState } from "react";
import FormField from "../../forms/FormField";
import { validateLoginCredentials } from "../../../utils/loginValidation";
import "./LoginForm.css";

const MESSAGE_LABELS = {
  authenticationError: "Erro:",
  unexpectedError: "Erro:",
  successMessage: "Sucesso:",
};

function LoginForm({
  email,
  password,
  onEmailChange,
  onPasswordChange,
  onSubmit,
  isPending = false,
  messages = {},
}) {
  const [submitted, setSubmitted] = useState(false);
  const [touchedFields, setTouchedFields] = useState({});
  const submissionInProgress = useRef(false);
  const validationErrors = validateLoginCredentials({ email, password });

  useEffect(() => {
    if (!isPending) {
      submissionInProgress.current = false;
    }
  }, [isPending]);

  function handleSubmit(event) {
    event.preventDefault();

    if (isPending || submissionInProgress.current) {
      return;
    }

    setSubmitted(true);

    if (Object.keys(validationErrors).length > 0 || !onSubmit) {
      return;
    }

    submissionInProgress.current = true;
    onSubmit({ email: email.trim(), password });
  }

  function handleBlur(fieldName) {
    setTouchedFields((previous) => ({ ...previous, [fieldName]: true }));
  }

  const showEmailError = submitted || touchedFields.email;
  const showPasswordError = submitted || touchedFields.password;
  const hasValidationErrors =
    (showEmailError && validationErrors.email) ||
    (showPasswordError && validationErrors.password);

  return (
    <form className="login-form" onSubmit={handleSubmit} noValidate>
      <div className="login-form-heading">
        <p className="login-form-eyebrow">Acesso ao sistema</p>
        <h1>Entrar no CLAI</h1>
        <p>Informe suas credenciais institucionais para continuar.</p>
      </div>

      {hasValidationErrors && (
        <div className="login-message login-message--error" role="alert">
          <strong>Atenção:</strong> Revise os campos indicados abaixo.
        </div>
      )}

      {Object.entries(messages).map(([type, message]) => {
        if (!message || !MESSAGE_LABELS[type]) {
          return null;
        }

        const isSuccess = type === "successMessage";

        return (
          <div
            className={`login-message ${
              isSuccess ? "login-message--success" : "login-message--error"
            }`}
            key={type}
            role={isSuccess ? "status" : "alert"}
            aria-live={isSuccess ? "polite" : "assertive"}
          >
            <strong>{MESSAGE_LABELS[type]}</strong> {message}
          </div>
        );
      })}

      <div className="login-form-fields">
        <FormField
          id="login-email"
          name="email"
          label="E-mail"
          type="email"
          value={email}
          onChange={onEmailChange}
          onBlur={() => handleBlur("email")}
          placeholder="nome@instituicao.edu.br"
          required
          disabled={isPending}
          autoComplete="username"
          error={showEmailError ? validationErrors.email : ""}
        />

        <FormField
          id="login-password"
          name="password"
          label="Senha"
          type="password"
          value={password}
          onChange={onPasswordChange}
          onBlur={() => handleBlur("password")}
          placeholder="Digite sua senha"
          required
          disabled={isPending}
          autoComplete="current-password"
          error={showPasswordError ? validationErrors.password : ""}
        />
      </div>

      <button
        className="login-submit"
        type="submit"
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending && <span className="login-spinner" aria-hidden="true" />}
        {isPending ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}

export default LoginForm;
