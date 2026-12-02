import { useMutation, useQueryClient } from '@tanstack/react-query';
import { desativarEstudoCaso } from '../../services/EstudoCasoService';

export function useDesativarEstudoCaso() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => desativarEstudoCaso(id),
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: ['estudo-de-caso', id] });
            queryClient.invalidateQueries({ queryKey: ['estudos-de-caso'] });
            queryClient.invalidateQueries({ queryKey: ['estudos-caso'] });
        },
    });
}
