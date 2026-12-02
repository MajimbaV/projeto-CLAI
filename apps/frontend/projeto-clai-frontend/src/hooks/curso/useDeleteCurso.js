import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteCurso } from "../../services/CursoService";

export function useDeleteCurso() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => deleteCurso(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cursos'] });
        },
    });
}
