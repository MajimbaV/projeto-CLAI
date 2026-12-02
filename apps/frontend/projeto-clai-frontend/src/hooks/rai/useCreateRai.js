import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postRAI } from '../../services/RaiService';

export function useCreateRai(options = {}) {
  const queryClient = useQueryClient();
  const { onSuccess, onError, ...mutationOptions } = options;

  return useMutation({
    ...mutationOptions,
    mutationFn: postRAI,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['rais'] }),
        queryClient.invalidateQueries({ queryKey: ['peas'] }),
      ]);

      return onSuccess?.(data, variables, onMutateResult, context);
    },
    onError: (error, variables, onMutateResult, context) =>
      onError?.(error, variables, onMutateResult, context),
  });
}
