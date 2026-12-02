import { useMutation, useQueryClient } from '@tanstack/react-query';
import { putPea } from '../../services/PeaService';

export function useUpdatePea(id) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload) => {
            if (!id) {
                return Promise.reject(new Error('Identificador do PEA inválido.'));
            }

            return putPea(id, payload);
        },
        onSuccess: (updatedPea) => {
            if (id && updatedPea) {
                queryClient.setQueryData(['pea', id], updatedPea);
            }

            if (updatedPea?.id) {
                queryClient.setQueriesData({ queryKey: ['peas'] }, (oldData) => {
                    if (!oldData || !Array.isArray(oldData.content)) {
                        return oldData;
                    }

                    return {
                        ...oldData,
                        content: oldData.content.map((item) =>
                            item?.id === updatedPea.id ? { ...item, ...updatedPea } : item,
                        ),
                    };
                });
            }

            queryClient.invalidateQueries({ queryKey: ['pea', id] });
            queryClient.invalidateQueries({ queryKey: ['peas'] });
            queryClient.invalidateQueries({ queryKey: ['peis'] });
        },
    });
}
