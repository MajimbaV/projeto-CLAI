import { useMutation, useQueryClient } from '@tanstack/react-query';
import { desativarPea } from '../../services/PeaService';

export function useDesativarPea() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => desativarPea(id),
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: ['pea', id] });
            queryClient.invalidateQueries({ queryKey: ['peas'] });
            queryClient.invalidateQueries({ queryKey: ['peis'] });
        },
    });
}
