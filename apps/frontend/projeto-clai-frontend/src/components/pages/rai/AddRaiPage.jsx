import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import RaiForm from "./RaiForm";

import { useGetPei } from "../../../hooks/pei/useGetPei";
import { useGetPea } from "../../../hooks/pea/useGetPea";
import { useGetAlunoByMatricula } from "../../../hooks/aluno/useGetAlunoByMatricula";

import { useCreateRai } from "../../../hooks/rai/useCreateRai";
import { useToast } from "../../../hooks/useToast";
import { mapearParaRaiDTO, mapearParaRaiForm } from "../../../utils/RaiMapper";

export default function AddRaiPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    matricula: matriculaParam,
    peiId: peiIdParam,
    peaId: peaIdParam,
  } = useParams();

  const [formError, setFormError] = useState(null);
  const { mutate: createRai, isPending } = useCreateRai();

  const estado = location.state ?? {};

  const peaId =
    peaIdParam ??
    estado.peaId ??
    estado.pea?.id ??
    estado.defaultValues?.peaId ??
    "";
  const { data: pea, isLoading: isLoadingPea, error: errorPea } = useGetPea(peaId);

  const peiId = pea?.peiId ?? peiIdParam ?? estado.peiId ?? estado.pei?.id ?? "";
  const { data: pei, isLoading: isLoadingPei, error: errorPei } = useGetPei(peiId);

  const alunoId = estado.aluno?.id ?? pea?.alunoId ?? pei?.alunoId ?? "";
  const matricula =
    matriculaParam ??
    estado.matriculaAluno ??
    aluno?.matricula ??
    aluno?.alunoMatricula ??
    aluno?.matricula ??
    pea?.alunoMatricula ??
    "";
    const { data: aluno, isLoading: isLoadingAluno, error: errorAluno } = useGetAlunoByMatricula(matricula);

  const vinculosCoerentes = Boolean(
    pea &&
    pei &&
    aluno &&
    alunoId &&
    String(pea.alunoId) === String(alunoId) &&
    String(pea.peiId) === String(pei.id) &&
    String(pei.alunoId) === String(alunoId) &&
    (!peiIdParam || String(peiIdParam) === String(pea.peiId)),
  );

  const defaultValues = {
    ...mapearParaRaiForm(estado.defaultValues),
    alunoId,
    peiId,
    peaId: pea?.id ?? "",
    alunoNome: aluno?.alunoNome ?? aluno?.nome ?? "",
    alunoMatricula: matricula,
    curso:
      aluno?.alunoCurso ??
      aluno?.curso?.nomeCurso ??
      (typeof aluno?.curso === "string" ? aluno.curso : "") ??
      "",
    componenteCurricular: pea?.componenteCurricular ?? "",
    periodoLetivo: pea?.semestreAno ?? "",
    docente: pea?.docente ?? "",
  };

  const { success: showSuccessToast, error: showErrorToast } = useToast();

  function voltarAoPlanejamento() {
    if (estado.returnTo) {
      navigate(estado.returnTo);
      return;
    }

    if (matricula) {
      navigate(`/planejamento/alunos/${encodeURIComponent(matricula)}`);
      return;
    }

    navigate(-1);
  }

  function handleSubmit(payload) {
    setFormError(null);

    if (
      payload.alunoId === null ||
      payload.alunoId === undefined ||
      payload.alunoId === "" ||
      payload.peiId === null ||
      payload.peiId === undefined ||
      payload.peiId === "" ||
      payload.peaId === null ||
      payload.peaId === undefined ||
      payload.peaId === ""
    ) {
      const mensagem =
        "Não foi possível identificar o estudante, o PEI ou o PEA associado.";

      setFormError(new Error(mensagem));
      showErrorToast(mensagem);
      return;
    }

    createRai(mapearParaRaiDTO(payload), {
      onSuccess: () => {
        showSuccessToast(
          "Relatório de Acompanhamento Individualizado cadastrado com sucesso!",
        );
        voltarAoPlanejamento();
      },
      onError: (error) => {
        setFormError(error);
        const mensagem =
          error?.response?.data?.detail ||
          error?.detail ||
          error?.message ||
          "Não foi possível cadastrar o RAI.";
        showErrorToast(mensagem);
      },
    });
  }

  if(isLoadingAluno || isLoadingPei || isLoadingPea) {
    return <div>Carregando dados...</div>;
  }

  if(errorAluno || errorPei || errorPea) {
    const mensagem =
      errorAluno?.response?.data?.detail ||
      errorPei?.response?.data?.detail ||
      "Não foi possível carregar os dados.";
    return <div>{mensagem}</div>;
  }

  if (!vinculosCoerentes) {
    return (
      <div className="rai-page-body">
        <div className="rai-alert" role="alert">
          Não foi possível identificar corretamente o estudante, o PEI e o PEA
          associado.
          <p>
            Abra o cadastro do RAI a partir do PEA correspondente no
            planejamento do estudante.
          </p>
        </div>

        <button
          type="button"
          className="rai-btn-cancel"
          onClick={voltarAoPlanejamento}
        >
          Voltar ao planejamento
        </button>
      </div>
    );
  }

  return (
    <div className="rai-page-body">
      <RaiForm
        mode="create"
        defaultValues={defaultValues}
        aluno={aluno}
        pei={pei}
        pea={pea}
        error={formError}
        isPending={isPending}
        onSubmit={handleSubmit}
        onCancel={voltarAoPlanejamento}
      />
    </div>
  );
}
