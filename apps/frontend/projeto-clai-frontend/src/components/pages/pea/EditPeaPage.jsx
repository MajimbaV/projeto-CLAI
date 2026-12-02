import { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import PeaForm from "./PeaForm";
import { useGetPea } from "../../../hooks/pea/useGetPea";
import { useUpdatePea } from "../../../hooks/pea/useUpdatePea";
import { useGetPei } from "../../../hooks/pei/useGetPei";
import { useGetAlunoByMatricula } from "../../../hooks/aluno/useGetAlunoByMatricula";
import { useToast } from "../../../hooks/useToast";
import {
  mapearParaPeaForm,
  mapearParaPeaUpdateDTO,
} from "../../../utils/peaMapper";
import {
  getApiErrorMessage,
  getHttpStatus,
} from "../../../utils/apiErrors";

export default function EditPeaPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    id,
    peaId: peaIdParam,
    matricula: matriculaParam,
  } = useParams();

  const { success: showSuccessToast } = useToast();

  const peaId = peaIdParam ?? id ?? "";
  const hasValidPeaId = Boolean(typeof peaId === "string" ? peaId.trim() : peaId);

  const {
    data: peaBuscado,
    isLoading: isLoadingPea,
    error: errorPea,
    refetch: refetchPea,
  } = useGetPea(peaId);

  const peiIdAssociado = peaBuscado?.peiId ?? "";

  const {
    data: peiBuscado,
    isLoading: isLoadingPei,
    error: errorPei,
    refetch: refetchPei,
  } = useGetPei(peiIdAssociado);

  const matriculaAssociada =
    peiBuscado?.alunoMatricula ??
    (peiBuscado && matriculaParam ? matriculaParam : "");

  const {
    data: alunoBuscado,
    isLoading: isLoadingAluno,
    error: errorAluno,
    refetch: refetchAluno,
  } = useGetAlunoByMatricula(matriculaAssociada);

  const {
    mutate: updatePea,
    isPending,
    error: errorUpdate,
  } = useUpdatePea(peaId);

  const defaultValues = useMemo(
    () => (peaBuscado ? mapearParaPeaForm(peaBuscado) : null),
    [peaBuscado],
  );

  const matriculaRetorno =
    alunoBuscado?.alunoMatricula ??
    peiBuscado?.alunoMatricula ??
    matriculaParam ??
    location.state?.matriculaAluno ??
    "";

  function voltarAoPlanejamento({ abaAtiva } = {}) {
    const state = abaAtiva ? { abaAtiva } : undefined;

    if (location.state?.returnTo) {
      navigate(location.state.returnTo, state ? { state } : undefined);
      return;
    }

    if (matriculaRetorno) {
      navigate(
        `/planejamento/alunos/${encodeURIComponent(matriculaRetorno)}`,
        state ? { state } : undefined,
      );
      return;
    }

    navigate(-1);
  }

  function handleSubmit(formValues) {
    if (isPending) {
      return;
    }

    if (!peaBuscado?.alunoId || !peaBuscado?.peiId || !alunoBuscado || !peiBuscado) {
      return;
    }

    const payload = mapearParaPeaUpdateDTO(
      formValues,
      peaBuscado.alunoId,
      peaBuscado.peiId,
    );

    updatePea(payload, {
      onSuccess: () => {
        showSuccessToast("Plano de Ensino Adaptado atualizado com sucesso!");
        voltarAoPlanejamento({ abaAtiva: "pei" });
      },
    });
  }

  if (!hasValidPeaId) {
    return (
      <div className="pea-body">
        <div className="pea-alert pea-alert-error" role="alert">
          Identificador do PEA inválido para edição.
        </div>

        <div className="pea-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="pea-btn-cancel"
            onClick={() => voltarAoPlanejamento({ abaAtiva: "pei" })}
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  if (isLoadingPea) {
    return (
      <div className="pea-body">
        <p>Carregando dados do Plano de Ensino Adaptado...</p>
      </div>
    );
  }

  if (errorPea) {
    const status = getHttpStatus(errorPea);
    const podeTentarNovamente = !status || status >= 500;

    return (
      <div className="pea-body">
        <div className="pea-alert pea-alert-error" role="alert">
          Erro ao carregar o PEA:{" "}
          {getApiErrorMessage(errorPea, {
            fallback: "Não foi possível carregar os dados do PEA.",
            notFoundMessage: "PEA não encontrado.",
          })}
        </div>

        <div className="pea-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="pea-btn-cancel"
            onClick={() => voltarAoPlanejamento({ abaAtiva: "pei" })}
          >
            Voltar
          </button>

          {podeTentarNovamente && (
            <button
              type="button"
              className="pea-btn-submit"
              onClick={() => refetchPea()}
            >
              Tentar novamente
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!peaBuscado || !peaBuscado.peiId || !peaBuscado.alunoId) {
    return (
      <div className="pea-body">
        <div className="pea-alert pea-alert-error" role="alert">
          Não foi possível localizar o PEA ou seus vínculos obrigatórios.
        </div>

        <div className="pea-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="pea-btn-cancel"
            onClick={() => voltarAoPlanejamento({ abaAtiva: "pei" })}
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  if (isLoadingPei) {
    return (
      <div className="pea-body">
        <p>Carregando dados do PEI associado...</p>
      </div>
    );
  }

  if (errorPei) {
    const status = getHttpStatus(errorPei);
    const podeTentarNovamente = !status || status >= 500;

    return (
      <div className="pea-body">
        <div className="pea-alert pea-alert-error" role="alert">
          Erro ao carregar o PEI associado:{" "}
          {getApiErrorMessage(errorPei, {
            fallback: "Não foi possível carregar os dados do PEI associado.",
            notFoundMessage: "PEI associado não encontrado.",
          })}
        </div>

        <div className="pea-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="pea-btn-cancel"
            onClick={() => voltarAoPlanejamento({ abaAtiva: "pei" })}
          >
            Voltar
          </button>

          {podeTentarNovamente && (
            <button
              type="button"
              className="pea-btn-submit"
              onClick={() => refetchPei()}
            >
              Tentar novamente
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!peiBuscado) {
    return (
      <div className="pea-body">
        <div className="pea-alert pea-alert-error" role="alert">
          PEI associado não encontrado.
        </div>

        <div className="pea-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="pea-btn-cancel"
            onClick={() => voltarAoPlanejamento({ abaAtiva: "pei" })}
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  if (isLoadingAluno) {
    return (
      <div className="pea-body">
        <p>Carregando dados do estudante associado...</p>
      </div>
    );
  }

  if (errorAluno) {
    const status = getHttpStatus(errorAluno);
    const podeTentarNovamente = !status || status >= 500;

    return (
      <div className="pea-body">
        <div className="pea-alert pea-alert-error" role="alert">
          Erro ao carregar os dados do estudante associado:{" "}
          {getApiErrorMessage(errorAluno, {
            fallback: "Não foi possível carregar os dados do estudante.",
            notFoundMessage: "Estudante associado não encontrado.",
          })}
        </div>

        <div className="pea-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="pea-btn-cancel"
            onClick={() => voltarAoPlanejamento({ abaAtiva: "pei" })}
          >
            Voltar
          </button>

          {podeTentarNovamente && (
            <button
              type="button"
              className="pea-btn-submit"
              onClick={() => refetchAluno()}
            >
              Tentar novamente
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!alunoBuscado) {
    return (
      <div className="pea-body">
        <div className="pea-alert pea-alert-error" role="alert">
          Estudante associado não encontrado.
        </div>

        <div className="pea-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="pea-btn-cancel"
            onClick={() => voltarAoPlanejamento({ abaAtiva: "pei" })}
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  return (
    <PeaForm
      mode="edit"
      defaultValues={defaultValues}
      aluno={alunoBuscado}
      pei={peiBuscado}
      error={errorUpdate}
      isPending={isPending}
      onSubmit={handleSubmit}
      onCancel={() => voltarAoPlanejamento({ abaAtiva: "pei" })}
    />
  );
}
