import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import PeiForm from "./PeiForm";

import { useGetAlunoByMatricula } from "../../../hooks/aluno/useGetAlunoByMatricula";
import { useCreatePei } from "../../../hooks/pei/useCreatePei";
import { mapearParaPeiDTO } from "../../../utils/peiMapper";

const VALORES_INICIAIS = {
  historico: "",
  necessidadesEspecificas: "",
  conhecimentosHabilidadesCapacidadesInteressesNecessidades: "",
  dificuldadesApresentadas: "",
  propostasAdaptacoesCurriculares: "",
};

export default function AddPeiPage() {
  const navigate = useNavigate();
  const { matricula } = useParams();

  const {
    data: aluno,
    isLoading: isLoadingAluno,
    error: errorAluno,
  } = useGetAlunoByMatricula(matricula);

  const { mutate: createPei, isPending, error: errorCreate } = useCreatePei();

  const [formData, setFormData] = useState(VALORES_INICIAIS);

  function voltarAoPlanejamento() {
    if (location.state?.returnTo) {
      navigate(location.state.returnTo);
      return;
    }

    if (matricula) {
      navigate(`/planejamento/alunos/${encodeURIComponent(matricula)}`);
      return;
    }

    navigate(-1);
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const payload = mapearParaPeiDTO(formData, aluno.id);

    createPei(payload, {
      onSuccess: () => voltarAoPlanejamento(),
    });
  }

  if (isLoadingAluno) {
    return <div>Carregando dados...</div>;
  }

  return (
    <PeiForm
      initialValues={formData}
      alunoSelecionado={aluno}
      onChange={handleChange}
      onSubmit={handleSubmit}
      onCancel={voltarAoPlanejamento}
      isLoading={isPending}
      errors={errorCreate || errorAluno}
    />
  );
}
