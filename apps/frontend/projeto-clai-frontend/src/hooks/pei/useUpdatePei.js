import { useMutation, useQueryClient } from '@tanstack/react-query';
import { putPei } from '../../services/PeiService';

export function useUpdatePei(id) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload) => {
            if (!id) {
                return Promise.reject(new Error('Identificador do PEI inválido.'));
            }

            return putPei(id, payload);
        },
        onSuccess: (updatedPei) => {
            if (id && updatedPei) {
                queryClient.setQueryData(['peis', id], updatedPei);
            }

            if (updatedPei?.id) {
                queryClient.setQueriesData({ queryKey: ['peis'] }, (oldData) => {
                    if (!oldData || !Array.isArray(oldData.content)) {
                        return oldData;
                    }

                    return {
                        ...oldData,
                        content: oldData.content.map((item) =>
                            item?.id === updatedPei.id ? { ...item, ...updatedPei } : item,
                        ),
                    };
                });
            }

            queryClient.invalidateQueries({ queryKey: ['peis', id] });
            queryClient.invalidateQueries({ queryKey: ['peis'] });
        },
    });
}