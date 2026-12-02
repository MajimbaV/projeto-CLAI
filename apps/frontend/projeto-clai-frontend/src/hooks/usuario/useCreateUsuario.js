import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postUsuario } from '../../services/UsuarioService';

export function useCreateUsuario() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: postUsuario,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['usuarios'] })
    });
}
