import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "../../../hooks/useToast";
import { useCreateUsuario } from "../../../hooks/usuario/useCreateUsuario";
import UsuarioForm from "./UsuarioForm";

function CreateUsuarioPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { success: showSuccessToast } = useToast();
  const { mutateAsync, isPending, reset } = useCreateUsuario();

  function limparEstadoMutation(payload) {
    reset();

    const mutationCache = queryClient.getMutationCache();
    const mutations = mutationCache.findAll({
      predicate: (mutation) => mutation.state.variables === payload,
    });

    mutations.forEach((mutation) => mutationCache.remove(mutation));
  }

  async function handleSubmit(payload) {
    try {
      await mutateAsync(payload);
    } finally {
      limparEstadoMutation(payload);
    }
  }

  function handleSuccess() {
    showSuccessToast("Usuário cadastrado com sucesso!");
    navigate("/usuarios");
  }

  function handleCancel() {
    navigate("/usuarios");
  }

  return (
    <UsuarioForm
      onSubmit={handleSubmit}
      onSuccess={handleSuccess}
      onCancel={handleCancel}
      isPending={isPending}
    />
  );
}

export default CreateUsuarioPage;
