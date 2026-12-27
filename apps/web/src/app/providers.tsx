import { QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, useState } from 'react';
import { BrowserRouter } from 'react-router';
import { SessionProvider } from '../auth/SessionProvider';
import { SchemeProvider } from '../theme/SchemeProvider';
import { ToastProvider } from '../ui/toasts/ToastProvider';
import { createQueryClient } from './queryClient';

/**
 * Outside in; each provider only needs the ones above it. Toasts and dialogs are drawn with the scheme's theme, and
 * SessionProvider navigates to sign-in on a 401. State that lives only while signed in is in SignedIn.
 */
export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(createQueryClient);
  return (
    <QueryClientProvider client={client}>
      <SchemeProvider>
        <ToastProvider>
          <BrowserRouter>
            <SessionProvider>{children}</SessionProvider>
          </BrowserRouter>
        </ToastProvider>
      </SchemeProvider>
    </QueryClientProvider>
  );
}
