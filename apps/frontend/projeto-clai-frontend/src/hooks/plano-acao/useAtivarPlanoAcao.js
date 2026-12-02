import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ativarPlanoAcao } from '../../services/PlanoAcaoService';

export function useAtivarPlanoAcao() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => ativarPlanoAcao(id),
        onSuccess: (updatedPlanoAcao, id) => {
            if (id && updatedPlanoAcao) {
                queryClient.setQueryData(['planos-acao', id], updatedPlanoAcao);
            }
            queryClient.invalidateQueries({ queryKey: ['planos-acao', id] });
            queryClient.invalidateQueries({ queryKey: ['planos-acao'] });
        },
    });
}
