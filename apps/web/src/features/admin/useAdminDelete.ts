import { useCallback } from 'react';
import { toApiError } from '../../api/api-error';
import { useToast } from '../../ui/toasts/ToastProvider';

/** Run a delete; say what happened in a toast. */
export function useAdminDelete() {
  const toast = useToast();
  return useCallback(
    async (run: () => Promise<unknown>, done: string, failTitle: string) => {
      try {
        await run();
        toast.show(done);
      } catch (e) {
        toast.showError(failTitle, toApiError(e));
      }
    },
    [toast],
  );
}
