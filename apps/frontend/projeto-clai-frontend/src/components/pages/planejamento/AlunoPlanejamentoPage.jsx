import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import AlunoPlanejamento from "./AlunoPlanejamento";
import { ConfirmModal } from "../../modal/confirmationDialog/ConfirmModal";
import { useToast } from "../../../hooks/useToast";
import { useGetAlunoByMatricula } from "../../../hooks/aluno/useGetAlunoByMatricula";
import { useGetPlanosAcaoByMatricula } from "../../../hooks/plano-acao/useGetPlanosAcaoByMatricula";
import { useGetPeisByMatricula } from "../../../hooks/pei/useGetPeisByMatricula";
import { useDesativarPei } from "../../../hooks/pei/useDesativarPei";
import { useAtivarPei } from "../../../hooks/pei/useAtivarPei";
import { useGetPeasByMatricula } from "../../../hooks/pea/useGetPeasByMatricula";
import { useGetRaisByMatricula } from "../../../hooks/rai/useGetRaisByMatricula";
import { useGetEstudosCasoByMatricula } from "../../../hooks/estudo-caso/useGetEstudosCasoByMatricula";
import { getApiErrorMessage } from "../../../utils/apiErrors";


function montarPei(pei, peas, rais) {
  const peiObj = {}
  peiObj.pei = pei
  peiObj.peas = peas.filter(pea => pea.peiId === pei.id)
  peiObj.peas.forEach(pea => {
    pea.rais = rais.filter(rai => rai.peaId === pea.id)
  })
  return peiObj
}

function checkPendencia(documento, tipoDocumento) {
  if (documento && documento.length > 0) {
    if (tipoDocumento === "estudoCaso") {
      for (const doc of documento) {
        if (doc.statusEstudoDeCaso === "VALIDO") {
          return false;
        }
      }
    }

    if (tipoDocumento === "planoAcao") {
      for (const doc of documento) {
        if (doc.statusAtivo === true) {
          return false;
        }
      }
    }

    if (tipoDocumento === "pei") {
      for (const doc of documento) {
        if (doc.pei.statusAtivo === true) {
          return false;
        }
      }
    }
  }
  return true;
}

function pendenciasDocumentos(documentos) {
  const pendenciaDocumentos = {
    estudoCaso: true,
    planoAcao: true,
    pei: true,
  }

  if (documentos.estudosCaso && documentos.estudosCaso.length > 0) {
    pendenciaDocumentos.estudoCaso = checkPendencia(documentos.estudosCaso, "estudoCaso");
  }

  if (documentos.planosAcao && documentos.planosAcao.length > 0) {
    pendenciaDocumentos.planoAcao = checkPendencia(documentos.planosAcao, "planoAcao");
  }

  if (documentos.peis && documentos.peis.length > 0) {
    pendenciaDocumentos.pei = checkPendencia(documentos.peis, "pei");
  }

  return pendenciaDocumentos;
}


function AlunoPlanejamentoPage() {
  const { matricula } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { success: showSuccessToast, error: showErrorToast } = useToast();

  const { mutate: desativarPei, isPending: isDesativandoPei } = useDesativarPei();
  const { mutate: ativarPei, isPending: isAtivandoPei } = useAtivarPei();

  const [modalDesativarPeiAberto, setModalDesativarPeiAberto] = useState(false);
  const [modalAtivarPeiAberto, setModalAtivarPeiAberto] = useState(false);
  const [peiSelecionado, setPeiSelecionado] = useState(null);

  const {
    data: aluno,
    isLoading: isLoadingAluno,
    error: errorAluno,
  } = useGetAlunoByMatricula(matricula);

  const {
    data: estudosCasoData,
    isLoading: isLoadingEstudosCaso,
    error: errorEstudosCaso,
  } = useGetEstudosCasoByMatricula(matricula, {
    sort: "situacaoEstudoDeCaso,desc",
  });

  const {
    data: planosData,
    isLoading: isLoadingPlanos,
    error: errorPlanos,
  } = useGetPlanosAcaoByMatricula(matricula, {
    sort: "statusAtivo,desc",
  });

  const {
    data: peisData,
    isLoading: isLoadingPeis,
    error: errorPeis,
  } = useGetPeisByMatricula(matricula, {
    sort: "ativo,desc",
  });


  const {
    data: peasData,
    isLoading: isLoadingPeas,
    error: errorPeas,
  } = useGetPeasByMatricula(matricula, {
    page: 0,
    size: 1000,
    sort: "id,asc",
  });

  const {
    data: raisData,
    isLoading: isLoadingRais,
    error: errorRais,
  } = useGetRaisByMatricula(matricula, {
    page: 0,
    size: 20,
    sort: "id,asc",
  });


  function getDocumentos() {
    const documentos = {};

    const estudosCaso = Array.isArray(estudosCasoData?.content) ? estudosCasoData.content : [];
    const planosAcao = Array.isArray(planosData?.content) ? planosData.content : [];
    const peis = Array.isArray(peisData?.content) ? peisData.content : [];
    const peas = Array.isArray(peasData?.content) ? peasData.content : [];
    const rais = Array.isArray(raisData?.content) ? raisData.content : [];

    documentos.estudosCaso = estudosCaso;
    documentos.planosAcao = planosAcao;
    documentos.peis = peis.map((pei) => montarPei(pei, peas, rais));
    return documentos;
  }

  function getLoadings() {
    const loadings = {};

    loadings.aluno = isLoadingAluno ;
    loadings.estudosCaso = isLoadingEstudosCaso;
    loadings.planosAcao = isLoadingPlanos;
    loadings.peis = isLoadingPeis;
    loadings.peas = isLoadingPeas;
    loadings.rais = isLoadingRais;

    return loadings;
  }

  function getErrors() {
    const errors = {};

    const alunoErrors =
      errorAluno?.response?.data || errorAluno?.message || errorAluno || null;

    const estudoCasoErrors = errorEstudosCaso?.response?.data || errorEstudosCaso?.message || errorEstudosCaso || null;

    const planosAcaoErrors =
    errorPlanos?.response?.data || errorPlanos?.message || errorPlanos || null;

    const peisErrors =
      errorPeis?.response?.data || errorPeis?.message || errorPeis || null;

    const peasErrors =
      errorPeas?.response?.data || errorPeas?.message || errorPeas || null;

    const raisErrors =
      errorRais?.response?.data || errorRais?.message || errorRais || null;

    errors.aluno = alunoErrors;
    errors.estudosCaso = estudoCasoErrors;
    errors.planosAcao = planosAcaoErrors;
    errors.peis = peisErrors;
    errors.peas = peasErrors;
    errors.rais = raisErrors;

    return errors;
  }

  function novoEstudoCaso() {
    navigate(`/alunos/${encodeURIComponent(matricula)}/estudo-caso/novo`, {
      state: {
        matricula,
      },
    });
  }

  function editarEstudoCaso(estudo) {
    const idEstudo =
      estudo.id ?? estudo._id ?? estudo.estudoCasoId ?? estudo.idEstudoCaso;

    if (idEstudo == null) return;

    navigate(
      `/alunos/${encodeURIComponent(matricula)}/estudo-caso/${encodeURIComponent(
        idEstudo,
      )}/editar`,
      {
        state: {
          estudoCaso: estudo,
          matricula,
        },
      },
    );
  }

  function editarPlanoAcao(plano) {
    const idPlano = plano?.id ?? plano?._id;

    if (!idPlano) return;

    navigate(`/plano-acao/editar/${encodeURIComponent(idPlano)}`, {
      state: {
        plano,
        matricula,
      },
    });
  }

  function novoPlanoAcao() {
    navigate("/plano-acao/novo", {
      state: {
        matricula,
      },
    });
  }

  function novoPei() {
    navigate(`/planejamento/alunos/${encodeURIComponent(matricula)}/pei/novo`, {
      state: {
        matricula,
      },
    });
  }

  function editarPei(pei) {
    const idPei = pei?.id ?? pei?._id;

    if (!idPei) return;

    navigate(
      `/planejamento/alunos/${encodeURIComponent(matricula)}/pei/${encodeURIComponent(idPei)}/editar`,
      {
        state: {
          pei,
          matricula,
          returnTo: `/planejamento/alunos/${encodeURIComponent(matricula)}`,
        },
      },
    );
  }

  function novoPea(pei, aluno) {
    const idPei = pei?.id ?? pei?._id;

    if (!idPei || !aluno) return;

    navigate(
      `/planejamento/alunos/${encodeURIComponent(matricula)}/pei/${encodeURIComponent(idPei)}/pea/novo`,
      {
        state: {
          aluno,
          pei,
          peiId: idPei,
          matriculaAluno: matricula,
          returnTo: `/planejamento/alunos/${encodeURIComponent(matricula)}`,
        },
      },
    );
  }

  function novoRai(pei, pea, aluno) {
    const idPei = pei?.id ?? pei?._id;
    const idPea = pea?.id ?? pea?._id;

    if (!idPei || !idPea || !aluno) return;

    navigate(
      `/planejamento/alunos/${encodeURIComponent(matricula)}/pei/${encodeURIComponent(idPei)}/pea/${encodeURIComponent(idPea)}/rai/novo`,
      {
        state: {
          aluno,
          pei,
          pea,
          peiId: idPei,
          peaId: idPea,
          matriculaAluno: matricula,
          returnTo: `/planejamento/alunos/${encodeURIComponent(matricula)}`,
        },
      },
    );
  }

  function editarRai(rai, pei, pea, aluno) {
    const idRai = rai?.id ?? rai?._id;
    const idPei = pei?.id ?? pei?._id;
    const idPea = pea?.id ?? pea?._id;

    if (!idRai || !idPei || !idPea || !aluno) return;

    navigate(
      `/planejamento/alunos/${encodeURIComponent(matricula)}/pei/${encodeURIComponent(idPei)}/pea/${encodeURIComponent(idPea)}/rai/${encodeURIComponent(idRai)}/editar`,
      {
        state: {
          aluno,
          pei,
          pea,
          rai,
          raiId: idRai,
          peiId: idPei,
          peaId: idPea,
          matriculaAluno: matricula,
          returnTo: `/planejamento/alunos/${encodeURIComponent(matricula)}`,
        },
      },
    );
  }

  function handleSolicitarDesativacaoPei(pei) {
    setPeiSelecionado(pei);
    setModalDesativarPeiAberto(true);
  }

  function handleConfirmarDesativacaoPei() {
    const idPei = peiSelecionado?.id ?? peiSelecionado?._id;
    if (!idPei || isDesativandoPei) return;

    desativarPei(idPei, {
      onSuccess: () => {
        setModalDesativarPeiAberto(false);
        setPeiSelecionado(null);
        showSuccessToast("PEI arquivado com sucesso!");
      },
      onError: (error) => {
        setModalDesativarPeiAberto(false);
        setPeiSelecionado(null);
        showErrorToast(
          `Erro ao arquivar PEI: ${getApiErrorMessage(error, {
            fallback: "Erro desconhecido.",
            notFoundMessage: "PEI não encontrado.",
          })}`,
        );
      },
    });
  }

  function handleCancelarDesativacaoPei() {
    setModalDesativarPeiAberto(false);
    setPeiSelecionado(null);
  }

  function handleSolicitarAtivacaoPei(pei) {
    setPeiSelecionado(pei);
    setModalAtivarPeiAberto(true);
  }

  function handleConfirmarAtivacaoPei() {
    const idPei = peiSelecionado?.id ?? peiSelecionado?._id;
    if (!idPei || isAtivandoPei) return;

    ativarPei(idPei, {
      onSuccess: () => {
        setModalAtivarPeiAberto(false);
        setPeiSelecionado(null);
        showSuccessToast("PEI ativado com sucesso!");
      },
      onError: (error) => {
        setModalAtivarPeiAberto(false);
        setPeiSelecionado(null);
        showErrorToast(
          `Erro ao ativar PEI: ${getApiErrorMessage(error, {
            fallback: "Erro desconhecido.",
            notFoundMessage: "PEI não encontrado.",
          })}`,
        );
      },
    });
  }

  function handleCancelarAtivacaoPei() {
    setModalAtivarPeiAberto(false);
    setPeiSelecionado(null);
  }

  const identificadorPeiSelecionado = peiSelecionado?.id ?? peiSelecionado?._id;
  const rotuloPeiSelecionado = identificadorPeiSelecionado
    ? `#${identificadorPeiSelecionado.toString().slice(-6)}`
    : "selecionado";

  return (
    <>
      <AlunoPlanejamento
        aluno={aluno}
        documentos={getDocumentos()}
        pendenciasDocumentos={pendenciasDocumentos(getDocumentos())}
        errors={getErrors()}
        loadings={getLoadings()}
        abaInicial={location.state?.abaAtiva}
        onBack={() => navigate("/planejamento/alunos")}
        onNovoEstudoCaso={novoEstudoCaso}
        onNovoPlanoAcao={novoPlanoAcao}
        onNovoPei={novoPei}
        onNovoPea={novoPea}
        onNovoRai={novoRai}
        onEditarRai={editarRai}
        onEditarPei={editarPei}
        onDeletePei={handleSolicitarDesativacaoPei}
        onAtivarPei={handleSolicitarAtivacaoPei}
        onEditarEstudoCaso={editarEstudoCaso}
        onEditarPlanoAcao={editarPlanoAcao}
      />

      <ConfirmModal
        isOpen={modalDesativarPeiAberto}
        title="Arquivar PEI"
        message={`Tem certeza que deseja arquivar o Plano de Ensino Individualizado ${rotuloPeiSelecionado}?`}
        confirmText="Arquivar"
        cancelText="Cancelar"
        onConfirm={handleConfirmarDesativacaoPei}
        onCancel={handleCancelarDesativacaoPei}
      />

      <ConfirmModal
        isOpen={modalAtivarPeiAberto}
        title="Ativar PEI"
        message={`Tem certeza que deseja ativar o Plano de Ensino Individualizado ${rotuloPeiSelecionado}?`}
        confirmText="Ativar"
        cancelText="Cancelar"
        onConfirm={handleConfirmarAtivacaoPei}
        onCancel={handleCancelarAtivacaoPei}
      />
    </>
  );
}

export default AlunoPlanejamentoPage;
