import { useQuery } from '@tanstack/react-query';
import { getRaiById } from '../../services/RaiService';

export function useGetRai(id) {
  const hasValidId = Boolean(typeof id === 'string' ? id.trim() : id);

  return useQuery({
    queryKey: ['rais', id],
    queryFn: () => getRaiById(id),
    enabled: hasValidId,
    staleTime: 5 * 60 * 1000,
  });
}
