import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import CursoView from "./CursoView";

import { useGetCursoById } from "../../../hooks/curso/useGetCursoById";
import { useDeleteCurso } from "../../../hooks/curso/useDeleteCurso";
import { useAtivarCurso } from "../../../hooks/curso/useAtivarCurso";
import { useToast } from "../../../hooks/useToast";
import {
  getApiErrorMessage,
  getHttpStatus,
} from "../../../utils/apiErrors";

import { ConfirmModal } from "../../modal/confirmationDialog/ConfirmModal";

function CursoViewPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    data: curso,
    isLoading,
    error,
    refetch,
  } = useGetCursoById(id);

  const { mutateAsync: deleteCurso } = useDeleteCurso();
  const { mutateAsync: ativarCurso } = useAtivarCurso();

  const [modalAberto, setModalAberto] = useState(false);
  const [cursoSelecionado, setCursoSelecionado] = useState(null);
  const [acaoSelecionada, setAcaoSelecionada] = useState(null);

  const operacaoEmAndamento = useRef(false);

  const { success: showSuccessToast, error: showErrorToast } = useToast();

  function handleSolicitarDesativacao(cursoSelecionado) {
    setCursoSelecionado(cursoSelecionado);
    setAcaoSelecionada("desativar");
    setModalAberto(true);
  }

  function handleSolicitarAtivacao(cursoSelecionado) {
    setCursoSelecionado(cursoSelecionado);
    setAcaoSelecionada("ativar");
    setModalAberto(true);
  }

  async function handleConfirmarAcao() {
    if (!cursoSelecionado || operacaoEmAndamento.current) {
      return;
    }

    operacaoEmAndamento.current = true;

    try {
      if (acaoSelecionada === "desativar") {
        await deleteCurso(cursoSelecionado.id);
        showSuccessToast("Curso desativado com sucesso!");
      } else if (acaoSelecionada === "ativar") {
        await ativarCurso(cursoSelecionado.id);
        showSuccessToast("Curso ativado com sucesso!");
      }

      setModalAberto(false);
      setCursoSelecionado(null);
      setAcaoSelecionada(null);

      navigate("/dados-academicos/cursos");
    } catch (erro) {
      showErrorToast(
        `Erro ao ${
          acaoSelecionada === "desativar" ? "desativar" : "ativar"
        } o curso: ${getApiErrorMessage(erro, {
          fallback: "Erro desconhecido.",
        })}`,
      );
    } finally {
      operacaoEmAndamento.current = false;
    }
  }

  function handleCancelarAcao() {
    if (operacaoEmAndamento.current) {
      return;
    }

    setModalAberto(false);
    setCursoSelecionado(null);
    setAcaoSelecionada(null);
  }

  const modalEhDesativacao = acaoSelecionada === "desativar";
  const statusErro = getHttpStatus(error);
  const podeTentarNovamente = !statusErro || statusErro >= 500;

  return (
    <>
      <CursoView
        curso={curso}
        isLoading={isLoading}
        error={error}
        onBack={() => navigate("/dados-academicos/cursos")}
        onEdit={(cursoSelecionado) =>
          navigate(
            `/dados-academicos/cursos/${encodeURIComponent(cursoSelecionado.id)}/editar`,
          )
        }
        onDelete={handleSolicitarDesativacao}
        onActivate={handleSolicitarAtivacao}
        onRetry={podeTentarNovamente ? refetch : undefined}
      />

      <ConfirmModal
        isOpen={modalAberto}
        title={modalEhDesativacao ? "Desativar Curso" : "Ativar Curso"}
        message={
          modalEhDesativacao
            ? `Tem certeza que deseja desativar o curso ${cursoSelecionado?.nomeCurso}?`
            : `Tem certeza que deseja ativar o curso ${cursoSelecionado?.nomeCurso}?`
        }
        confirmText={modalEhDesativacao ? "Desativar" : "Ativar"}
        cancelText="Cancelar"
        onConfirm={handleConfirmarAcao}
        onCancel={handleCancelarAcao}
      />
    </>
  );
}

export default CursoViewPage;
