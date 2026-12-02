import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ativarPei } from '../../services/PeiService';

export function useAtivarPei() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => ativarPei(id),
        onSuccess: (updatedPei, id) => {
            if (id && updatedPei) {
                queryClient.setQueryData(['peis', id], updatedPei);
            }
            queryClient.invalidateQueries({ queryKey: ['peis', id] });
            queryClient.invalidateQueries({ queryKey: ['peis'] });
        },
    });
}
