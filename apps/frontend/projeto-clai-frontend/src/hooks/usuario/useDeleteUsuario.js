import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteUsuario } from '../../services/UsuarioService';

export function useDeleteUsuario() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteUsuario,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['usuarios'] })
    });
}
