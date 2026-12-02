import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteUsuario } from '../../services/UsuarioService';

export function useDesativarUsuario() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteUsuario,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['usuarios'] })
    });
}
