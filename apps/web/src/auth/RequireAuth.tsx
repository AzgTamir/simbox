import { Navigate, Outlet, useLocation } from 'react-router';
import { type LoginState } from './SessionProvider';
import { getToken } from './token';

/** Nothing in SimBox shows before you sign in. The first gate; the whole chain is described on PageGate. */
export function RequireAuth() {
  const location = useLocation();
  if (getToken()) return <Outlet />;
  const state: LoginState = { from: location.pathname + location.search };
  return <Navigate to="/login" replace state={state} />;
}
