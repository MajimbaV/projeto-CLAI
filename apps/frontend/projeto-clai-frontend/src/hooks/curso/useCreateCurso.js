import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postCurso } from "../../services/CursoService";

export function useCreateCurso() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: postCurso,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cursos'] });
        },
    });
}
