import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import AlunoPlanejamento from "./AlunoPlanejamento";
import { ConfirmModal } from "../../modal/confirmationDialog/ConfirmModal";
import { useToast } from "../../../hooks/useToast";
import { useGetAlunoByMatricula } from "../../../hooks/aluno/useGetAlunoByMatricula";
import { useGetPlanosAcaoByMatricula } from "../../../hooks/plano-acao/useGetPlanosAcaoByMatricula";
import { useDesativarPlanoAcao } from "../../../hooks/plano-acao/useDesativarPlanoAcao";
import { useAtivarPlanoAcao } from "../../../hooks/plano-acao/useAtivarPlanoAcao";
import { useGetPeisByMatricula } from "../../../hooks/pei/useGetPeisByMatricula";
import { useDesativarPei } from "../../../hooks/pei/useDesativarPei";
import { useAtivarPei } from "../../../hooks/pei/useAtivarPei";
import { useGetPeasByMatricula } from "../../../hooks/pea/useGetPeasByMatricula";
import { useDesativarPea } from "../../../hooks/pea/useDesativarPea";
import { useAtivarPea } from "../../../hooks/pea/useAtivarPea";
import { useGetRaisByMatricula } from "../../../hooks/rai/useGetRaisByMatricula";
import { useDesativarRai } from "../../../hooks/rai/useDesativarRai";
import { useAtivarRai } from "../../../hooks/rai/useAtivarRai";
import { useGetEstudosCasoByMatricula } from "../../../hooks/estudo-caso/useGetEstudosCasoByMatricula";
import { useDesativarEstudoCaso } from "../../../hooks/estudo-caso/useDesativarEstudoCaso";
import { useAtivarEstudoCaso } from "../../../hooks/estudo-caso/useAtivarEstudoCaso";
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
  const { mutate: desativarEstudoCaso, isPending: isDesativandoEstudoCaso } = useDesativarEstudoCaso();
  const { mutate: ativarEstudoCaso, isPending: isAtivandoEstudoCaso } = useAtivarEstudoCaso();
  const { mutate: desativarPlanoAcao, isPending: isDesativandoPlanoAcao } = useDesativarPlanoAcao();
  const { mutate: ativarPlanoAcao, isPending: isAtivandoPlanoAcao } = useAtivarPlanoAcao();
  const { mutate: desativarPea, isPending: isDesativandoPea } = useDesativarPea();
  const { mutate: ativarPea, isPending: isAtivandoPea } = useAtivarPea();
  const { mutate: desativarRai, isPending: isDesativandoRai } = useDesativarRai();
  const { mutate: ativarRai, isPending: isAtivandoRai } = useAtivarRai();

  const [modalDesativarPeiAberto, setModalDesativarPeiAberto] = useState(false);
  const [modalAtivarPeiAberto, setModalAtivarPeiAberto] = useState(false);
  const [peiSelecionado, setPeiSelecionado] = useState(null);

  const [modalDesativarEstudoCasoAberto, setModalDesativarEstudoCasoAberto] = useState(false);
  const [modalAtivarEstudoCasoAberto, setModalAtivarEstudoCasoAberto] = useState(false);
  const [estudoCasoSelecionado, setEstudoCasoSelecionado] = useState(null);

  const [modalDesativarPlanoAcaoAberto, setModalDesativarPlanoAcaoAberto] = useState(false);
  const [modalAtivarPlanoAcaoAberto, setModalAtivarPlanoAcaoAberto] = useState(false);
  const [planoAcaoSelecionado, setPlanoAcaoSelecionado] = useState(null);

  const [modalDesativarPeaAberto, setModalDesativarPeaAberto] = useState(false);
  const [modalAtivarPeaAberto, setModalAtivarPeaAberto] = useState(false);
  const [peaSelecionado, setPeaSelecionado] = useState(null);

  const [modalDesativarRaiAberto, setModalDesativarRaiAberto] = useState(false);
  const [modalAtivarRaiAberto, setModalAtivarRaiAberto] = useState(false);
  const [raiSelecionado, setRaiSelecionado] = useState(null);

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

  function editarPea(pea, pei, aluno) {
    const idPea = pea?.id ?? pea?._id;
    const idPei = pei?.id ?? pei?._id ?? pea?.peiId;

    if (!idPea || !idPei) return;

    navigate(
      `/planejamento/alunos/${encodeURIComponent(matricula)}/pei/${encodeURIComponent(idPei)}/pea/${encodeURIComponent(idPea)}/editar`,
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

  function handleSolicitarDesativacaoEstudoCaso(estudo) {
    setEstudoCasoSelecionado(estudo);
    setModalDesativarEstudoCasoAberto(true);
  }

  function handleConfirmarDesativacaoEstudoCaso() {
    const idEstudo =
      estudoCasoSelecionado?.id ??
      estudoCasoSelecionado?._id ??
      estudoCasoSelecionado?.estudoCasoId ??
      estudoCasoSelecionado?.idEstudoCaso;

    if (!idEstudo || isDesativandoEstudoCaso) return;

    desativarEstudoCaso(idEstudo, {
      onSuccess: () => {
        setModalDesativarEstudoCasoAberto(false);
        setEstudoCasoSelecionado(null);
        showSuccessToast("Estudo de caso arquivado com sucesso!");
      },
      onError: (error) => {
        setModalDesativarEstudoCasoAberto(false);
        setEstudoCasoSelecionado(null);
        showErrorToast(
          `Erro ao arquivar estudo de caso: ${getApiErrorMessage(error, {
            fallback: "Erro desconhecido.",
            notFoundMessage: "Estudo de caso não encontrado.",
          })}`,
        );
      },
    });
  }

  function handleCancelarDesativacaoEstudoCaso() {
    setModalDesativarEstudoCasoAberto(false);
    setEstudoCasoSelecionado(null);
  }

  function handleSolicitarAtivacaoEstudoCaso(estudo) {
    setEstudoCasoSelecionado(estudo);
    setModalAtivarEstudoCasoAberto(true);
  }

  function handleConfirmarAtivacaoEstudoCaso() {
    const idEstudo =
      estudoCasoSelecionado?.id ??
      estudoCasoSelecionado?._id ??
      estudoCasoSelecionado?.estudoCasoId ??
      estudoCasoSelecionado?.idEstudoCaso;

    if (!idEstudo || isAtivandoEstudoCaso) return;

    ativarEstudoCaso(idEstudo, {
      onSuccess: () => {
        setModalAtivarEstudoCasoAberto(false);
        setEstudoCasoSelecionado(null);
        showSuccessToast("Estudo de caso ativado com sucesso!");
      },
      onError: (error) => {
        setModalAtivarEstudoCasoAberto(false);
        setEstudoCasoSelecionado(null);
        showErrorToast(
          `Erro ao ativar estudo de caso: ${getApiErrorMessage(error, {
            fallback: "Erro desconhecido.",
            notFoundMessage: "Estudo de caso não encontrado.",
          })}`,
        );
      },
    });
  }

  function handleCancelarAtivacaoEstudoCaso() {
    setModalAtivarEstudoCasoAberto(false);
    setEstudoCasoSelecionado(null);
  }

  function handleSolicitarDesativacaoPlanoAcao(plano) {
    setPlanoAcaoSelecionado(plano);
    setModalDesativarPlanoAcaoAberto(true);
  }

  function handleConfirmarDesativacaoPlanoAcao() {
    const idPlano =
      planoAcaoSelecionado?.id ??
      planoAcaoSelecionado?._id ??
      planoAcaoSelecionado?.planoAcaoId;

    if (!idPlano || isDesativandoPlanoAcao) return;

    desativarPlanoAcao(idPlano, {
      onSuccess: () => {
        setModalDesativarPlanoAcaoAberto(false);
        setPlanoAcaoSelecionado(null);
        showSuccessToast("Plano de Ação arquivado com sucesso!");
      },
      onError: (error) => {
        setModalDesativarPlanoAcaoAberto(false);
        setPlanoAcaoSelecionado(null);
        showErrorToast(
          `Erro ao arquivar Plano de Ação: ${getApiErrorMessage(error, {
            fallback: "Erro desconhecido.",
            notFoundMessage: "Plano de Ação não encontrado.",
          })}`,
        );
      },
    });
  }

  function handleCancelarDesativacaoPlanoAcao() {
    setModalDesativarPlanoAcaoAberto(false);
    setPlanoAcaoSelecionado(null);
  }

  function handleSolicitarAtivacaoPlanoAcao(plano) {
    setPlanoAcaoSelecionado(plano);
    setModalAtivarPlanoAcaoAberto(true);
  }

  function handleConfirmarAtivacaoPlanoAcao() {
    const idPlano =
      planoAcaoSelecionado?.id ??
      planoAcaoSelecionado?._id ??
      planoAcaoSelecionado?.planoAcaoId;

    if (!idPlano || isAtivandoPlanoAcao) return;

    ativarPlanoAcao(idPlano, {
      onSuccess: () => {
        setModalAtivarPlanoAcaoAberto(false);
        setPlanoAcaoSelecionado(null);
        showSuccessToast("Plano de Ação ativado com sucesso!");
      },
      onError: (error) => {
        setModalAtivarPlanoAcaoAberto(false);
        setPlanoAcaoSelecionado(null);
        showErrorToast(
          `Erro ao ativar Plano de Ação: ${getApiErrorMessage(error, {
            fallback: "Erro desconhecido.",
            notFoundMessage: "Plano de Ação não encontrado.",
          })}`,
        );
      },
    });
  }

  function handleCancelarAtivacaoPlanoAcao() {
    setModalAtivarPlanoAcaoAberto(false);
    setPlanoAcaoSelecionado(null);
  }

  function handleSolicitarDesativacaoPea(pea) {
    setPeaSelecionado(pea);
    setModalDesativarPeaAberto(true);
  }

  function handleConfirmarDesativacaoPea() {
    const idPea = peaSelecionado?.id ?? peaSelecionado?._id;

    if (!idPea || isDesativandoPea) return;

    desativarPea(idPea, {
      onSuccess: () => {
        setModalDesativarPeaAberto(false);
        setPeaSelecionado(null);
        showSuccessToast("PEA arquivado com sucesso!");
      },
      onError: (error) => {
        setModalDesativarPeaAberto(false);
        setPeaSelecionado(null);
        showErrorToast(
          `Erro ao arquivar PEA: ${getApiErrorMessage(error, {
            fallback: "Erro desconhecido.",
            notFoundMessage: "PEA não encontrado.",
          })}`,
        );
      },
    });
  }

  function handleCancelarDesativacaoPea() {
    setModalDesativarPeaAberto(false);
    setPeaSelecionado(null);
  }

  function handleSolicitarAtivacaoPea(pea) {
    setPeaSelecionado(pea);
    setModalAtivarPeaAberto(true);
  }

  function handleConfirmarAtivacaoPea() {
    const idPea = peaSelecionado?.id ?? peaSelecionado?._id;

    if (!idPea || isAtivandoPea) return;

    ativarPea(idPea, {
      onSuccess: () => {
        setModalAtivarPeaAberto(false);
        setPeaSelecionado(null);
        showSuccessToast("PEA ativado com sucesso!");
      },
      onError: (error) => {
        setModalAtivarPeaAberto(false);
        setPeaSelecionado(null);
        showErrorToast(
          `Erro ao ativar PEA: ${getApiErrorMessage(error, {
            fallback: "Erro desconhecido.",
            notFoundMessage: "PEA não encontrado.",
          })}`,
        );
      },
    });
  }

  function handleCancelarAtivacaoPea() {
    setModalAtivarPeaAberto(false);
    setPeaSelecionado(null);
  }

  function handleSolicitarDesativacaoRai(rai) {
    setRaiSelecionado(rai);
    setModalDesativarRaiAberto(true);
  }

  function handleConfirmarDesativacaoRai() {
    const idRai = raiSelecionado?.id ?? raiSelecionado?._id;

    if (!idRai || isDesativandoRai) return;

    desativarRai(idRai, {
      onSuccess: () => {
        setModalDesativarRaiAberto(false);
        setRaiSelecionado(null);
        showSuccessToast("RAI arquivado com sucesso!");
      },
      onError: (error) => {
        setModalDesativarRaiAberto(false);
        setRaiSelecionado(null);
        showErrorToast(
          `Erro ao arquivar RAI: ${getApiErrorMessage(error, {
            fallback: "Erro desconhecido.",
            notFoundMessage: "RAI não encontrado.",
          })}`,
        );
      },
    });
  }

  function handleCancelarDesativacaoRai() {
    setModalDesativarRaiAberto(false);
    setRaiSelecionado(null);
  }

  function handleSolicitarAtivacaoRai(rai) {
    setRaiSelecionado(rai);
    setModalAtivarRaiAberto(true);
  }

  function handleConfirmarAtivacaoRai() {
    const idRai = raiSelecionado?.id ?? raiSelecionado?._id;

    if (!idRai || isAtivandoRai) return;

    ativarRai(idRai, {
      onSuccess: () => {
        setModalAtivarRaiAberto(false);
        setRaiSelecionado(null);
        showSuccessToast("RAI ativado com sucesso!");
      },
      onError: (error) => {
        setModalAtivarRaiAberto(false);
        setRaiSelecionado(null);
        showErrorToast(
          `Erro ao ativar RAI: ${getApiErrorMessage(error, {
            fallback: "Erro desconhecido.",
            notFoundMessage: "RAI não encontrado.",
          })}`,
        );
      },
    });
  }

  function handleCancelarAtivacaoRai() {
    setModalAtivarRaiAberto(false);
    setRaiSelecionado(null);
  }

  const identificadorPeiSelecionado = peiSelecionado?.id ?? peiSelecionado?._id;
  const rotuloPeiSelecionado = identificadorPeiSelecionado
    ? `#${identificadorPeiSelecionado.toString().slice(-6)}`
    : "selecionado";

  const identificadorEstudoSelecionado =
    estudoCasoSelecionado?.id ??
    estudoCasoSelecionado?._id ??
    estudoCasoSelecionado?.estudoCasoId ??
    estudoCasoSelecionado?.idEstudoCaso;
  const rotuloEstudoSelecionado = identificadorEstudoSelecionado
    ? `#${identificadorEstudoSelecionado.toString().slice(-6)}`
    : "selecionado";

  const identificadorPlanoSelecionado =
    planoAcaoSelecionado?.id ??
    planoAcaoSelecionado?._id ??
    planoAcaoSelecionado?.planoAcaoId;
  const rotuloPlanoSelecionado = identificadorPlanoSelecionado
    ? `#${identificadorPlanoSelecionado.toString().slice(-6)}`
    : "selecionado";

  const identificadorPeaSelecionado = peaSelecionado?.id ?? peaSelecionado?._id;
  const rotuloPeaSelecionado =
    peaSelecionado?.componenteCurricular ||
    (identificadorPeaSelecionado
      ? `#${identificadorPeaSelecionado.toString().slice(-6)}`
      : "selecionado");

  const identificadorRaiSelecionado = raiSelecionado?.id ?? raiSelecionado?._id;
  const rotuloRaiSelecionado = identificadorRaiSelecionado
    ? `#${identificadorRaiSelecionado.toString().slice(-6)}`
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
        onEditarPea={editarPea}
        onDeletePea={handleSolicitarDesativacaoPea}
        onAtivarPea={handleSolicitarAtivacaoPea}
        onNovoRai={novoRai}
        onEditarRai={editarRai}
        onDeleteRai={handleSolicitarDesativacaoRai}
        onAtivarRai={handleSolicitarAtivacaoRai}
        onEditarPei={editarPei}
        onDeletePei={handleSolicitarDesativacaoPei}
        onAtivarPei={handleSolicitarAtivacaoPei}
        onEditarEstudoCaso={editarEstudoCaso}
        onDeleteEstudoCaso={handleSolicitarDesativacaoEstudoCaso}
        onAtivarEstudoCaso={handleSolicitarAtivacaoEstudoCaso}
        onEditarPlanoAcao={editarPlanoAcao}
        onDeletePlanoAcao={handleSolicitarDesativacaoPlanoAcao}
        onAtivarPlanoAcao={handleSolicitarAtivacaoPlanoAcao}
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

      <ConfirmModal
        isOpen={modalDesativarEstudoCasoAberto}
        title="Arquivar Estudo de Caso"
        message={`Tem certeza que deseja arquivar o Estudo de Caso ${rotuloEstudoSelecionado}?`}
        confirmText="Arquivar"
        cancelText="Cancelar"
        onConfirm={handleConfirmarDesativacaoEstudoCaso}
        onCancel={handleCancelarDesativacaoEstudoCaso}
      />

      <ConfirmModal
        isOpen={modalAtivarEstudoCasoAberto}
        title="Ativar Estudo de Caso"
        message={`Tem certeza que deseja ativar o Estudo de Caso ${rotuloEstudoSelecionado}?`}
        confirmText="Ativar"
        cancelText="Cancelar"
        onConfirm={handleConfirmarAtivacaoEstudoCaso}
        onCancel={handleCancelarAtivacaoEstudoCaso}
      />

      <ConfirmModal
        isOpen={modalDesativarPlanoAcaoAberto}
        title="Arquivar Plano de Ação"
        message={`Tem certeza que deseja arquivar o Plano de Ação ${rotuloPlanoSelecionado}?`}
        confirmText="Arquivar"
        cancelText="Cancelar"
        onConfirm={handleConfirmarDesativacaoPlanoAcao}
        onCancel={handleCancelarDesativacaoPlanoAcao}
      />

      <ConfirmModal
        isOpen={modalAtivarPlanoAcaoAberto}
        title="Ativar Plano de Ação"
        message={`Tem certeza que deseja ativar o Plano de Ação ${rotuloPlanoSelecionado}?`}
        confirmText="Ativar"
        cancelText="Cancelar"
        onConfirm={handleConfirmarAtivacaoPlanoAcao}
        onCancel={handleCancelarAtivacaoPlanoAcao}
      />

      <ConfirmModal
        isOpen={modalDesativarPeaAberto}
        title="Arquivar PEA"
        message={`Tem certeza que deseja arquivar o Plano de Ensino Adaptado (${rotuloPeaSelecionado})?`}
        confirmText="Arquivar"
        cancelText="Cancelar"
        onConfirm={handleConfirmarDesativacaoPea}
        onCancel={handleCancelarDesativacaoPea}
      />

      <ConfirmModal
        isOpen={modalAtivarPeaAberto}
        title="Ativar PEA"
        message={`Tem certeza que deseja ativar o Plano de Ensino Adaptado (${rotuloPeaSelecionado})?`}
        confirmText="Ativar"
        cancelText="Cancelar"
        onConfirm={handleConfirmarAtivacaoPea}
        onCancel={handleCancelarAtivacaoPea}
      />

      <ConfirmModal
        isOpen={modalDesativarRaiAberto}
        title="Arquivar RAI"
        message={`Tem certeza que deseja arquivar o Relatório de Acompanhamento Individualizado ${rotuloRaiSelecionado}?`}
        confirmText="Arquivar"
        cancelText="Cancelar"
        onConfirm={handleConfirmarDesativacaoRai}
        onCancel={handleCancelarDesativacaoRai}
      />

      <ConfirmModal
        isOpen={modalAtivarRaiAberto}
        title="Ativar RAI"
        message={`Tem certeza que deseja ativar o Relatório de Acompanhamento Individualizado ${rotuloRaiSelecionado}?`}
        confirmText="Ativar"
        cancelText="Cancelar"
        onConfirm={handleConfirmarAtivacaoRai}
        onCancel={handleCancelarAtivacaoRai}
      />
    </>
  );
}

export default AlunoPlanejamentoPage;
