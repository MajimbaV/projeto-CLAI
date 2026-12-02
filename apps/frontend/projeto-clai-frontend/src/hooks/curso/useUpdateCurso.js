import { useMutation, useQueryClient } from "@tanstack/react-query";
import { putCurso } from "../../services/CursoService";

export function useUpdateCurso(id) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data) => putCurso(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cursos'] });
            queryClient.invalidateQueries({ queryKey: ['cursos', 'detail', id] });
        },
    });
}
