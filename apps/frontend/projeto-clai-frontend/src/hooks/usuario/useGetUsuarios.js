import { useQuery } from '@tanstack/react-query';
import { getUsuarios } from '../../services/UsuarioService';

export function useGetUsuarios({ page = 1, size = 20, sort = 'nome,asc' } = {}) {
    const currentPage = Math.max(page, 1);
    const pageSize = Math.max(size, 1);

    return useQuery({
        queryKey: ['usuarios', { page: currentPage, size: pageSize, sort }],
        queryFn: () => getUsuarios({
            page: currentPage - 1,
            size: pageSize,
            sort
        }),
        staleTime: 5 * 60 * 1000,
        placeholderData: (previousData) => previousData
    });
}
