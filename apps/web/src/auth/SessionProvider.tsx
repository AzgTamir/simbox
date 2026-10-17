import { SimBoxMessages } from '@simbox/contracts';
import { useQueryClient } from '@tanstack/react-query';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { login, logout } from '../api/session.queries';
import { onSessionEnded } from './sessionEvents';
import { clearToken, setToken } from './token';

/** What the sign-in page reads from the route: why you're here, and where to go back to. */
export interface LoginState {
  from?: string;
  notice?: string;
}

interface SessionApi {
  signIn: (userName: string, password: string, from?: string) => Promise<void>;
  signOut: () => void;
}

const SessionContext = createContext<SessionApi | null>(null);
const SIGNED_OUT = "You're signed out.";

export function SessionProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const here = useRef(location);
  here.current = location;

  const leave = useCallback(
    (state: LoginState) => {
      clearToken();
      qc.clear();
      navigate('/login', { replace: true, state });
    },
    [qc, navigate],
  );

  // A 401 from any call: sign in again, then come back to this page.
  useEffect(() => {
    const stopListening = onSessionEnded(() => {
      const { pathname, search } = here.current;
      if (pathname === '/login') return;
      leave({ from: pathname + search, notice: SimBoxMessages.sessionEnded });
    });
    return stopListening;
  }, [leave]);

  const api = useMemo<SessionApi>(
    () => ({
      signIn: async (userName, password, from) => {
        const res = await login({ userName, password });
        setToken(res.token);
        qc.clear();
        navigate(from && from !== '/login' ? from : '/dashboard', { replace: true });
      },
      signOut: () => {
        void logout().catch(() => undefined); // the token is read before this returns
        leave({ notice: SIGNED_OUT });
      },
    }),
    [qc, navigate, leave],
  );

  return <SessionContext.Provider value={api}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionApi {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession needs <SessionProvider>');
  return ctx;
}
