import { useQuery } from "@tanstack/react-query";
import { getCursoBySigla } from "../../services/CursoService";

export function useGetCursoBySigla(sigla) {
  return useQuery({
    queryKey: ["cursos", "sigla", sigla],
    queryFn: () => getCursoBySigla(sigla),
    enabled: Boolean(sigla),
    staleTime: 5 * 60 * 1000,
    placeholderData: (prev) => prev,
  });
}
