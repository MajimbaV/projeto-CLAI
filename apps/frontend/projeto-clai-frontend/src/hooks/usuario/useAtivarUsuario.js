import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ativarUsuario } from '../../services/UsuarioService';

export function useAtivarUsuario() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ativarUsuario,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['usuarios'] })
    });
}
