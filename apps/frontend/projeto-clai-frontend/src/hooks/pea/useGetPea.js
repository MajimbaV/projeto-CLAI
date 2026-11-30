import { useQuery, } from '@tanstack/react-query';
import { getPeaById } from '../../services/PeaService';

export function useGetPea(peaId) {
    return useQuery({
        queryKey: ['pea', peaId],
        queryFn: () => getPeaById(peaId),
        staleTime: 5 * 60 * 1000, // 5 minutos
        placeholderData: (prev) => prev 
    });
}