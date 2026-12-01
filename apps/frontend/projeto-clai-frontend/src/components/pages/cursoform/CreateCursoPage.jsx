import CursoForm from "./CursoForm";
import { useCreateCurso } from "../../../hooks/curso/useCreateCurso";

function CreateCursoPage() {
  const { mutateAsync: createCurso, isPending } = useCreateCurso();

  return (
    <CursoForm
      onSubmit={createCurso}
      isPending={isPending}
      mode="create"
    />
  );
}

export default CreateCursoPage;
