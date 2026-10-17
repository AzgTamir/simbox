import { QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, useState } from 'react';
import { BrowserRouter } from 'react-router';
import { SessionProvider } from '../auth/SessionProvider';
import { SchemeProvider } from '../theme/SchemeProvider';
import { ToastProvider } from '../ui/toasts/ToastProvider';
import { createQueryClient } from './queryClient';

/**
 * Provider order, outside in. Each one only needs the ones above it:
 *   QueryClient   server data; everything below can fetch
 *   Scheme        light / dark and the MUI theme (toasts and dialogs are drawn with it)
 *   Toast         messages; used by the router's pages and by SessionProvider
 *   Router        the URL; SessionProvider navigates to sign-in when a 401 comes
 *   Session       token and "your session ended" handling
 * Drawer and Carry are not here: they live only while signed in (see SignedIn).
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
