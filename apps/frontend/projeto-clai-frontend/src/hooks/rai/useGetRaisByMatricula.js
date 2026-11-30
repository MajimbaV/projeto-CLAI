import { useQuery } from '@tanstack/react-query';
import { getRais } from '../../services/RaiService';

export function useGetRaisByMatricula(
  matriculaAluno,
  { page = 1, size = 10, sort = 'id,asc', filters = {} } = {},
) {
  const paginaAtual = page >= 1 ? page : 1;
  const tamanhoPagina = size >= 1 ? size : 10;

  return useQuery({
    queryKey: [
      'rais',
      'matricula',
      matriculaAluno,
      paginaAtual,
      tamanhoPagina,
      sort,
      filters,
    ],
    enabled: Boolean(matriculaAluno),
    queryFn: () =>
      getRais({
        page: paginaAtual - 1,
        size: tamanhoPagina,
        sort,
        filters: {
          ...filters,
          matriculaAluno,
        },
      }),
    staleTime: 5 * 60 * 1000,
  });
}
