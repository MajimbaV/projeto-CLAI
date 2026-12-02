import { useMutation, useQueryClient } from '@tanstack/react-query';
import { desativarRai } from '../../services/RaiService';

export function useDesativarRai() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => desativarRai(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['rais', id] });
      queryClient.invalidateQueries({ queryKey: ['rais'] });
      queryClient.invalidateQueries({ queryKey: ['peas'] });
      queryClient.invalidateQueries({ queryKey: ['peis'] });
    },
  });
}
