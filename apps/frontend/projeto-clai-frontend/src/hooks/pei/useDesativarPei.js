import { useMutation, useQueryClient } from '@tanstack/react-query';
import { desativarPei } from '../../services/PeiService';

export function useDesativarPei() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => desativarPei(id),
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: ['peis', id] });
            queryClient.invalidateQueries({ queryKey: ['peis'] });
        },
    });
}
