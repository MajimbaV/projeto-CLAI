import { useQuery } from '@tanstack/react-query';
import { getPeiById } from '../../services/PeiService';

export function useGetPei(id) {
    const hasValidId = Boolean(typeof id === 'string' ? id.trim() : id);

    return useQuery({
        queryKey: ['peis', id],
        queryFn: () => getPeiById(id),
        enabled: hasValidId,
        staleTime: 5 * 60 * 1000, // 5 minutos
    });
}