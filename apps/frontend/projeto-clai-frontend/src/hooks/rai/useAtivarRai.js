import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ativarRai } from '../../services/RaiService';

export function useAtivarRai() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => ativarRai(id),
    onSuccess: (updatedRai, id) => {
      if (id && updatedRai) {
        queryClient.setQueryData(['rais', id], updatedRai);
      }
      queryClient.invalidateQueries({ queryKey: ['rais', id] });
      queryClient.invalidateQueries({ queryKey: ['rais'] });
      queryClient.invalidateQueries({ queryKey: ['peas'] });
      queryClient.invalidateQueries({ queryKey: ['peis'] });
    },
  });
}
