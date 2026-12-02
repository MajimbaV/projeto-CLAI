import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ativarCurso } from "../../services/CursoService";

export function useAtivarCurso() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => ativarCurso(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cursos'] });
        },
    });
}
