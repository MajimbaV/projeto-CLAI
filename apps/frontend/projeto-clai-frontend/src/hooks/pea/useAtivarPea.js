import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ativarPea } from '../../services/PeaService';

export function useAtivarPea() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => ativarPea(id),
        onSuccess: (updatedPea, id) => {
            if (id && updatedPea) {
                queryClient.setQueryData(['pea', id], updatedPea);
            }
            queryClient.invalidateQueries({ queryKey: ['pea', id] });
            queryClient.invalidateQueries({ queryKey: ['peas'] });
            queryClient.invalidateQueries({ queryKey: ['peis'] });
        },
    });
}
