import { useQuery } from '@tanstack/react-query';
import { getRaiById } from '../../services/RaiService';

export function useGetRai(id) {
  return useQuery({
    queryKey: ['rais', id],
    queryFn: () => getRaiById(id),
    enabled: Boolean(id),
    staleTime: 5 * 60 * 1000,
    placeholderData: (previousData) => previousData,
  });
}
