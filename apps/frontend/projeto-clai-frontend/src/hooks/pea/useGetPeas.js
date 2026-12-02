import { useQuery } from '@tanstack/react-query';
import { getPeas } from '../../services/PeaService';

export function useGetPeas({page = 1, size = 10, sort = 'componenteCurricular,asc', filters = {}} = {}) {
    if (page < 1){
        page = 1; 
    }
    if (size < 1){
        size = 10; 
    }

    return useQuery({
        queryKey: ['peas', {page, size, sort, filters}],
        queryFn: () => getPeas({
            page: page - 1, 
            size: size, 
            sort: sort, 
            filters: filters
        }),
        staleTime: 5 * 60 * 1000, // 5 minutos
        placeholderData: (prev) => prev 
    });
}