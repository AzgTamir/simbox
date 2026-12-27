import { useCallback } from 'react';
import { useToast } from './toasts/ToastProvider';

interface CopyMessages {
  copied: string;
  blocked: string;
}

export function useCopyToClipboard() {
  const toast = useToast();
  return useCallback(
    async (text: string, messages: CopyMessages) => {
      try {
        await navigator.clipboard.writeText(text);
        toast.show(messages.copied);
      } catch {
        toast.show(messages.blocked);
      }
    },
    [toast],
  );
}
