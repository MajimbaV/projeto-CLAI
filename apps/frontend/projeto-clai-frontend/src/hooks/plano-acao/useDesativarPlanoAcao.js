import { useMutation, useQueryClient } from '@tanstack/react-query';
import { desativarPlanoAcao } from '../../services/PlanoAcaoService';

export function useDesativarPlanoAcao() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => desativarPlanoAcao(id),
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: ['planos-acao', id] });
            queryClient.invalidateQueries({ queryKey: ['planos-acao'] });
        },
    });
}
