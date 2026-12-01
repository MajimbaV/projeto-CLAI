import { useNavigate, useParams } from "react-router-dom";

import CursoForm from "./CursoForm";

import { useGetCursoById } from "../../../hooks/curso/useGetCursoById";
import { useUpdateCurso } from "../../../hooks/curso/useUpdateCurso";
import {
  getApiErrorMessage,
  getHttpStatus,
} from "../../../utils/apiErrors";

function EditCursoPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    data: curso,
    isLoading,
    error: loadError,
    refetch,
  } = useGetCursoById(id);

  const { mutateAsync: updateCurso, isPending } = useUpdateCurso(id);

  if (isLoading) {
    return <CursoForm isLoading mode="edit" />;
  }

  if (loadError) {
    const status = getHttpStatus(loadError);
    const podeTentarNovamente = !status || status >= 500;

    return (
      <div className="curso-form-body">
        <div className="curso-form-header">
          <h1 className="curso-form-header-text">Editar curso</h1>
        </div>

        <div className="curso-form-error-banner">
          <p>
            Erro:{" "}
            {getApiErrorMessage(loadError, {
              fallback: "Não foi possível carregar o curso.",
            })}
          </p>
        </div>

        <div className="curso-form-buttons-group">
          <button
            type="button"
            className="curso-form-btn-cancel"
            onClick={() => navigate("/dados-academicos/cursos")}
          >
            Voltar para cursos
          </button>

          {podeTentarNovamente && (
            <button
              type="button"
              className="curso-form-btn-submit"
              onClick={() => refetch()}
            >
              Tentar novamente
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!curso) {
    return (
      <div className="curso-form-body">
        <div className="curso-form-header">
          <h1 className="curso-form-header-text">Editar curso</h1>
        </div>

        <div className="curso-form-error-banner">
          <p>Erro: Curso não encontrado.</p>
        </div>

        <button
          type="button"
          className="curso-form-btn-cancel"
          onClick={() => navigate("/dados-academicos/cursos")}
        >
          Voltar para cursos
        </button>
      </div>
    );
  }

  return (
    <CursoForm
      onSubmit={updateCurso}
      isPending={isPending}
      defaultValues={curso}
      mode="edit"
    />
  );
}

export default EditCursoPage;
