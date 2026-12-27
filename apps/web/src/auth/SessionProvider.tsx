import { SimBoxMessages } from '@simbox/contracts';
import { useQueryClient } from '@tanstack/react-query';
import { type ReactNode, useCallback, useEffect, useMemo, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { login, logout } from '../api/session.queries';
import { createContextWithRequiredProvider } from '../ui/createContextWithRequiredProvider';
import { type LoginState } from './loginState';
import { onSessionEnded } from './sessionEvents';
import { clearToken, setToken } from './token';

interface SessionApi {
  signIn: (userName: string, password: string, from?: string) => Promise<void>;
  signOut: () => void;
}

const [SessionContext, useSession] = createContextWithRequiredProvider<SessionApi>('useSession', 'SessionProvider');

export { useSession };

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
    return onSessionEnded(() => {
      const { pathname, search } = here.current;
      if (pathname !== '/login') leave({ from: pathname + search, notice: SimBoxMessages.sessionEnded });
    });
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
        // `logout()` reads the token before `leave` clears it.
        void logout().catch(() => undefined);
        leave({ notice: SIGNED_OUT });
      },
    }),
    [qc, navigate, leave],
  );

  return <SessionContext value={api}>{children}</SessionContext>;
}
