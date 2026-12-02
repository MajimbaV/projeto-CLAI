import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ativarEstudoCaso } from '../../services/EstudoCasoService';

export function useAtivarEstudoCaso() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => ativarEstudoCaso(id),
        onSuccess: (updatedEstudoCaso, id) => {
            if (id && updatedEstudoCaso) {
                queryClient.setQueryData(['estudo-de-caso', id], updatedEstudoCaso);
            }
            queryClient.invalidateQueries({ queryKey: ['estudo-de-caso', id] });
            queryClient.invalidateQueries({ queryKey: ['estudos-de-caso'] });
            queryClient.invalidateQueries({ queryKey: ['estudos-caso'] });
        },
    });
}
