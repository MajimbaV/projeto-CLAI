import { useQuery } from "@tanstack/react-query";
import { getCursos } from "../../services/CursoService";

function normalizeFilters(filters = {}) {
  return {
    nomeCurso: filters?.nomeCurso,
    modalidade: filters?.modalidade,
    nivelEnsino: filters?.nivelEnsino,
    turno: filters?.turno,
    statusAtivo: filters?.statusAtivo ?? true,
  };
}

export function useGetCursos({ page = 1, size = 10, sort = "nomeCurso,asc", filters } = {}) {
  const paginaAtual = Math.max(1, Number(page) || 1);
  const tamanhoPagina = Math.max(1, Number(size) || 10);
  const filtrosNormalizados = normalizeFilters(filters);

  return useQuery({
    queryKey: [
      "cursos",
      "list",
      {
        page: paginaAtual,
        size: tamanhoPagina,
        sort,
        filters: filtrosNormalizados,
      },
    ],
    queryFn: () =>
      getCursos({
        page: paginaAtual - 1,
        size: tamanhoPagina,
        sort,
        filters: filtrosNormalizados,
      }),
    staleTime: 5 * 60 * 1000,
    placeholderData: (prev) => prev,
  });
}
