import { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import RaiForm from "./RaiForm";
import { useGetRai } from "../../../hooks/rai/useGetRai";
import { useUpdateRai } from "../../../hooks/rai/useUpdateRai";
import { useGetPea } from "../../../hooks/pea/useGetPea";
import { useGetPei } from "../../../hooks/pei/useGetPei";
import { useGetAlunoByMatricula } from "../../../hooks/aluno/useGetAlunoByMatricula";
import { useToast } from "../../../hooks/useToast";
import {
  mapearParaRaiForm,
  mapearParaRaiUpdateDTO,
} from "../../../utils/RaiMapper";
import {
  getApiErrorMessage,
  getHttpStatus,
} from "../../../utils/apiErrors";

export default function EditRaiPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    id,
    raiId: raiIdParam,
    matricula: matriculaParam,
  } = useParams();

  const { success: showSuccessToast } = useToast();

  const raiId = raiIdParam ?? id ?? "";
  const hasValidRaiId = Boolean(typeof raiId === "string" ? raiId.trim() : raiId);

  const {
    data: raiBuscado,
    isLoading: isLoadingRai,
    error: errorRai,
    refetch: refetchRai,
  } = useGetRai(raiId);

  const peaIdAssociado = raiBuscado?.peaId ?? "";

  const {
    data: peaBuscado,
    isLoading: isLoadingPea,
    error: errorPea,
    refetch: refetchPea,
  } = useGetPea(peaIdAssociado);

  const peiIdAssociado = raiBuscado?.peiId ?? peaBuscado?.peiId ?? "";

  const {
    data: peiBuscado,
    isLoading: isLoadingPei,
    error: errorPei,
    refetch: refetchPei,
  } = useGetPei(peiIdAssociado);

  const matriculaAssociada =
    raiBuscado?.alunoMatricula ??
    peiBuscado?.alunoMatricula ??
    (raiBuscado && matriculaParam ? matriculaParam : "");

  const {
    data: alunoBuscado,
    isLoading: isLoadingAluno,
    error: errorAluno,
    refetch: refetchAluno,
  } = useGetAlunoByMatricula(matriculaAssociada);

  const {
    mutate: updateRai,
    isPending,
    error: errorUpdate,
  } = useUpdateRai(raiId);

  const defaultValues = useMemo(() => {
    if (!raiBuscado) return null;

    const dadosForm = mapearParaRaiForm(raiBuscado);

    return {
      ...dadosForm,
      alunoId: raiBuscado.alunoId ?? alunoBuscado?.id ?? "",
      peiId: raiBuscado.peiId ?? peaBuscado?.peiId ?? peiBuscado?.id ?? "",
      peaId: raiBuscado.peaId ?? peaBuscado?.id ?? "",
      alunoNome:
        alunoBuscado?.alunoNome ??
        alunoBuscado?.nome ??
        raiBuscado.alunoNome ??
        "",
      alunoMatricula:
        alunoBuscado?.alunoMatricula ??
        alunoBuscado?.matricula ??
        raiBuscado.alunoMatricula ??
        "",
      curso:
        alunoBuscado?.curso?.nomeCurso ??
        alunoBuscado?.alunoCurso ??
        (typeof alunoBuscado?.curso === "string" ? alunoBuscado.curso : "") ??
        "",
      componenteCurricular:
        peaBuscado?.componenteCurricular ??
        raiBuscado.componenteCurricular ??
        "",
      periodoLetivo: peaBuscado?.semestreAno ?? raiBuscado.semestreAno ?? "",
      docente: peaBuscado?.docente ?? raiBuscado.docente ?? "",
    };
  }, [raiBuscado, peaBuscado, peiBuscado, alunoBuscado]);

  const matriculaRetorno =
    alunoBuscado?.alunoMatricula ??
    raiBuscado?.alunoMatricula ??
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

    if (
      !raiBuscado?.alunoId ||
      !raiBuscado?.peaId ||
      !peaBuscado ||
      !alunoBuscado
    ) {
      return;
    }

    const payload = mapearParaRaiUpdateDTO(
      formValues,
      raiBuscado.alunoId,
      raiBuscado.peaId,
    );

    updateRai(payload, {
      onSuccess: () => {
        showSuccessToast(
          "Relatório de Acompanhamento Individualizado atualizado com sucesso!",
        );
        voltarAoPlanejamento({ abaAtiva: "pei" });
      },
    });
  }

  if (!hasValidRaiId) {
    return (
      <div className="rai-page-body">
        <div className="rai-alert rai-alert-error" role="alert">
          Identificador do RAI inválido para edição.
        </div>

        <div className="rai-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="rai-btn-cancel"
            onClick={() => voltarAoPlanejamento({ abaAtiva: "pei" })}
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  if (isLoadingRai) {
    return (
      <div className="rai-page-body">
        <p>Carregando dados do Relatório de Acompanhamento Individualizado...</p>
      </div>
    );
  }

  if (errorRai) {
    const status = getHttpStatus(errorRai);
    const podeTentarNovamente = !status || status >= 500;

    return (
      <div className="rai-page-body">
        <div className="rai-alert rai-alert-error" role="alert">
          Erro ao carregar o RAI:{" "}
          {getApiErrorMessage(errorRai, {
            fallback: "Não foi possível carregar os dados do RAI.",
            notFoundMessage: "RAI não encontrado.",
          })}
        </div>

        <div className="rai-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="rai-btn-cancel"
            onClick={() => voltarAoPlanejamento({ abaAtiva: "pei" })}
          >
            Voltar
          </button>

          {podeTentarNovamente && (
            <button
              type="button"
              className="rai-btn-submit"
              onClick={() => refetchRai()}
            >
              Tentar novamente
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!raiBuscado || !raiBuscado.peaId || !raiBuscado.alunoId) {
    return (
      <div className="rai-page-body">
        <div className="rai-alert rai-alert-error" role="alert">
          Não foi possível localizar o RAI ou seus vínculos obrigatórios.
        </div>

        <div className="rai-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="rai-btn-cancel"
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
      <div className="rai-page-body">
        <p>Carregando dados do PEA associado...</p>
      </div>
    );
  }

  if (errorPea) {
    const status = getHttpStatus(errorPea);
    const podeTentarNovamente = !status || status >= 500;

    return (
      <div className="rai-page-body">
        <div className="rai-alert rai-alert-error" role="alert">
          Erro ao carregar o PEA associado:{" "}
          {getApiErrorMessage(errorPea, {
            fallback: "Não foi possível carregar os dados do PEA associado.",
            notFoundMessage: "PEA associado não encontrado.",
          })}
        </div>

        <div className="rai-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="rai-btn-cancel"
            onClick={() => voltarAoPlanejamento({ abaAtiva: "pei" })}
          >
            Voltar
          </button>

          {podeTentarNovamente && (
            <button
              type="button"
              className="rai-btn-submit"
              onClick={() => refetchPea()}
            >
              Tentar novamente
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!peaBuscado) {
    return (
      <div className="rai-page-body">
        <div className="rai-alert rai-alert-error" role="alert">
          PEA associado não encontrado.
        </div>

        <div className="rai-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="rai-btn-cancel"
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
      <div className="rai-page-body">
        <p>Carregando dados do PEI associado...</p>
      </div>
    );
  }

  if (errorPei) {
    const status = getHttpStatus(errorPei);
    const podeTentarNovamente = !status || status >= 500;

    return (
      <div className="rai-page-body">
        <div className="rai-alert rai-alert-error" role="alert">
          Erro ao carregar o PEI associado:{" "}
          {getApiErrorMessage(errorPei, {
            fallback: "Não foi possível carregar os dados do PEI associado.",
            notFoundMessage: "PEI associado não encontrado.",
          })}
        </div>

        <div className="rai-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="rai-btn-cancel"
            onClick={() => voltarAoPlanejamento({ abaAtiva: "pei" })}
          >
            Voltar
          </button>

          {podeTentarNovamente && (
            <button
              type="button"
              className="rai-btn-submit"
              onClick={() => refetchPei()}
            >
              Tentar novamente
            </button>
          )}
        </div>
      </div>
    );
  }

  if (isLoadingAluno) {
    return (
      <div className="rai-page-body">
        <p>Carregando dados do estudante associado...</p>
      </div>
    );
  }

  if (errorAluno) {
    const status = getHttpStatus(errorAluno);
    const podeTentarNovamente = !status || status >= 500;

    return (
      <div className="rai-page-body">
        <div className="rai-alert rai-alert-error" role="alert">
          Erro ao carregar os dados do estudante associado:{" "}
          {getApiErrorMessage(errorAluno, {
            fallback: "Não foi possível carregar os dados do estudante.",
            notFoundMessage: "Estudante associado não encontrado.",
          })}
        </div>

        <div className="rai-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="rai-btn-cancel"
            onClick={() => voltarAoPlanejamento({ abaAtiva: "pei" })}
          >
            Voltar
          </button>

          {podeTentarNovamente && (
            <button
              type="button"
              className="rai-btn-submit"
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
      <div className="rai-page-body">
        <div className="rai-alert rai-alert-error" role="alert">
          Estudante associado não encontrado.
        </div>

        <div className="rai-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="rai-btn-cancel"
            onClick={() => voltarAoPlanejamento({ abaAtiva: "pei" })}
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  const vinculosCoerentes = Boolean(
    String(raiBuscado.peaId) === String(peaBuscado.id) &&
      String(raiBuscado.alunoId) === String(alunoBuscado.id) &&
      String(peaBuscado.alunoId) === String(alunoBuscado.id),
  );

  if (!vinculosCoerentes) {
    return (
      <div className="rai-page-body">
        <div className="rai-alert rai-alert-error" role="alert">
          Não foi possível validar os vínculos entre o estudante, o PEA e este
          RAI.
        </div>

        <div className="rai-buttons-group" style={{ marginTop: "16px" }}>
          <button
            type="button"
            className="rai-btn-cancel"
            onClick={() => voltarAoPlanejamento({ abaAtiva: "pei" })}
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rai-page-body">
      <RaiForm
        mode="edit"
        defaultValues={defaultValues}
        aluno={alunoBuscado}
        pei={peiBuscado}
        pea={peaBuscado}
        error={errorUpdate}
        isPending={isPending}
        onSubmit={handleSubmit}
        onCancel={() => voltarAoPlanejamento({ abaAtiva: "pei" })}
      />
    </div>
  );
}
