import { useQuery } from "@tanstack/react-query";
import { getCursoById } from "../../services/CursoService";

export function useGetCursoById(id) {
  return useQuery({
    queryKey: ["cursos", "detail", id],
    queryFn: () => getCursoById(id),
    enabled: Boolean(id),
    staleTime: 5 * 60 * 1000,
    placeholderData: (prev) => prev,
  });
}
