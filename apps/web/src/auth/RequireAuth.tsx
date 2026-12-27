import { Navigate, Outlet, useLocation } from 'react-router';
import { type LoginState } from './loginState';
import { getToken } from './token';

export function RequireAuth() {
  const location = useLocation();
  if (getToken()) return <Outlet />;
  const state: LoginState = { from: location.pathname + location.search };
  return <Navigate to="/login" replace state={state} />;
}
