import { useMutation, useQueryClient } from '@tanstack/react-query';
import { putRai } from '../../services/RaiService';

export function useUpdateRai(id) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => {
      if (!id) {
        return Promise.reject(new Error('Identificador do RAI inválido.'));
      }

      return putRai(id, payload);
    },
    onSuccess: (updatedRai) => {
      if (id && updatedRai) {
        queryClient.setQueryData(['rais', id], updatedRai);
      }

      if (updatedRai?.id) {
        queryClient.setQueriesData({ queryKey: ['rais'] }, (oldData) => {
          if (!oldData || !Array.isArray(oldData.content)) {
            return oldData;
          }

          return {
            ...oldData,
            content: oldData.content.map((item) =>
              item?.id === updatedRai.id ? { ...item, ...updatedRai } : item,
            ),
          };
        });
      }

      queryClient.invalidateQueries({ queryKey: ['rais', id] });
      queryClient.invalidateQueries({ queryKey: ['rais'] });
      queryClient.invalidateQueries({ queryKey: ['peas'] });
      queryClient.invalidateQueries({ queryKey: ['peis'] });
    },
  });
}
