import { useQuery } from '@tanstack/react-query';
import { getPeaById } from '../../services/PeaService';

export function useGetPea(peaId) {
    const hasValidId = Boolean(typeof peaId === 'string' ? peaId.trim() : peaId);

    return useQuery({
        queryKey: ['pea', peaId],
        queryFn: () => getPeaById(peaId),
        enabled: hasValidId,
        staleTime: 5 * 60 * 1000, // 5 minutos
    });
}