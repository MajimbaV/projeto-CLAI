import { useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";

import PeiForm from "./PeiForm";

import { useUpdatePei } from "../../../hooks/pei/useUpdatePei";
import { useGetAlunoByMatricula } from "../../../hooks/aluno/useGetAlunoByMatricula";
import { useGetPei } from "../../../hooks/pei/useGetPei";
import { useToast } from "../../../hooks/useToast";
import {
  mapearParaPeiForm,
  mapearParaPeiUpdateDTO,
} from "../../../utils/peiMapper";
import {
  getApiErrorMessage,
  getHttpStatus,
} from "../../../utils/apiErrors";

export default function EditPeiPage() {
  const navigate = useNavigate();
  const { matricula, id } = useParams();
  const location = useLocation();
  const { success: showSuccessToast } = useToast();

  const hasValidId = Boolean(id && id.trim());
  const hasValidMatricula = Boolean(matricula && matricula.trim());

  const peiEstadoNavegacao = location.state?.pei || null;
  const peiInicial =
    peiEstadoNavegacao &&
    hasValidId &&
    String(peiEstadoNavegacao.id ?? peiEstadoNavegacao._id ?? "") === String(id)
      ? peiEstadoNavegacao
      : null;

  const {
    data: peiBuscado,
    isLoading: isLoadingPei,
    error: errorPei,
    refetch: refetchPei,
  } = useGetPei(id);

  const {
    data: aluno,
    isLoading: isLoadingAluno,
    error: errorAluno,
    refetch: refetchAluno,
  } = useGetAlunoByMatricula(matricula);

  const {
    mutate: updatePei,
    isPending,
    error: errorUpdate,
    reset: resetUpdate,
  } = useUpdatePei(id);

  function voltarAoPlanejamento({ abaAtiva } = {}) {
    const state = abaAtiva ? { abaAtiva } : undefined;

    if (location.state?.returnTo) {
      navigate(location.state.returnTo, state ? { state } : undefined);
      return;
    }

    if (hasValidMatricula) {
      navigate(
        `/planejamento/alunos/${encodeURIComponent(matricula)}`,
        state ? { state } : undefined,
      );
      return;
    }

    navigate(-1);
  }

  function handleSuccess() {
    showSuccessToast("PEI atualizado com sucesso!");
    voltarAoPlanejamento({ abaAtiva: "pei" });
  }

  if (!hasValidId || !hasValidMatricula) {
    return (
      <div className="pei-body">
        <div className="pei-alert" role="alert">
          Parâmetros inválidos para edição do PEI.
        </div>

        <div className="pei-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="pei-btn-cancel"
            onClick={() => voltarAoPlanejamento()}
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  if (isLoadingAluno || isLoadingPei) {
    const mensagemCarregamento =
      isLoadingAluno && isLoadingPei
        ? "Carregando dados do estudante e do PEI..."
        : isLoadingAluno
          ? "Carregando dados do estudante..."
          : "Carregando dados do PEI...";

    return (
      <div className="pei-body">
        <p>{mensagemCarregamento}</p>
      </div>
    );
  }

  if (errorAluno) {
    const status = getHttpStatus(errorAluno);
    const podeTentarNovamente = !status || status >= 500;

    return (
      <div className="pei-body">
        <div className="pei-alert" role="alert">
          Erro ao carregar os dados do estudante:{" "}
          {getApiErrorMessage(errorAluno, {
            fallback: "Não foi possível carregar os dados do estudante.",
            notFoundMessage: "Estudante não encontrado.",
          })}
        </div>

        <div className="pei-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="pei-btn-cancel"
            onClick={() => voltarAoPlanejamento()}
          >
            Voltar
          </button>

          {podeTentarNovamente && (
            <button
              type="button"
              className="pei-btn-submit"
              onClick={() => refetchAluno()}
            >
              Tentar novamente
            </button>
          )}
        </div>
      </div>
    );
  }

  if (errorPei) {
    const status = getHttpStatus(errorPei);
    const podeTentarNovamente = !status || status >= 500;

    return (
      <div className="pei-body">
        <div className="pei-alert" role="alert">
          Erro ao carregar os dados do PEI:{" "}
          {getApiErrorMessage(errorPei, {
            fallback: "Não foi possível carregar os dados do PEI.",
            notFoundMessage: "PEI não encontrado.",
          })}
        </div>

        <div className="pei-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="pei-btn-cancel"
            onClick={() => voltarAoPlanejamento()}
          >
            Voltar
          </button>

          {podeTentarNovamente && (
            <button
              type="button"
              className="pei-btn-submit"
              onClick={() => refetchPei()}
            >
              Tentar novamente
            </button>
          )}
        </div>
      </div>
    );
  }

  const peiAtual = peiBuscado ?? peiInicial;

  if (!aluno || !peiAtual) {
    return (
      <div className="pei-body">
        <div className="pei-alert" role="alert">
          {!aluno ? "Estudante não encontrado." : "PEI não encontrado."}
        </div>

        <div className="pei-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="pei-btn-cancel"
            onClick={() => voltarAoPlanejamento()}
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  return (
    <EditPeiForm
      key={id}
      peiAtual={peiAtual}
      aluno={aluno}
      isPending={isPending}
      error={errorUpdate}
      updatePei={updatePei}
      onResetError={resetUpdate}
      onSuccess={handleSuccess}
      onCancel={() => voltarAoPlanejamento({ abaAtiva: "pei" })}
    />
  );
}

function EditPeiForm({
  peiAtual,
  aluno,
  isPending,
  error,
  updatePei,
  onResetError,
  onSuccess,
  onCancel,
}) {
  const [edicoes, setEdicoes] = useState({});

  const formData = {
    ...mapearParaPeiForm(peiAtual),
    ...edicoes,
  };

  function handleChange(event) {
    const { name, value } = event.target;

    if (error) {
      onResetError?.();
    }

    setEdicoes((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (isPending) {
      return;
    }

    const payload = mapearParaPeiUpdateDTO(formData);

    updatePei(payload, {
      onSuccess: () => {
        onSuccess?.();
      },
    });
  }

  return (
    <PeiForm
      initialValues={formData}
      alunoSelecionado={aluno}
      onChange={handleChange}
      onSubmit={handleSubmit}
      onCancel={onCancel}
      isLoading={isPending}
      errors={error}
    />
  );
}
