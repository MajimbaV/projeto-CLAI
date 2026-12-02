import { useMutation, useQueryClient } from '@tanstack/react-query';
import { desativarUsuario } from '../../services/UsuarioService';

export function useDesativarUsuario() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: desativarUsuario,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['usuarios'] })
    });
}
