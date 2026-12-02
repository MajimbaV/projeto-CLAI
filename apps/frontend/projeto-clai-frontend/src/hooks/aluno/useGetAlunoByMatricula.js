import { useQuery } from '@tanstack/react-query';
import { getAlunoByMatricula } from '../../services/AlunoService';

export function useGetAlunoByMatricula(matricula) {
    const hasValidMatricula = Boolean(
        typeof matricula === 'string' ? matricula.trim() : matricula,
    );

    return useQuery({
        queryKey: ['alunos', matricula],
        queryFn: () => getAlunoByMatricula(matricula),
        enabled: hasValidMatricula,
        staleTime: 5 * 60 * 1000, // 5 minutos
    });
}
