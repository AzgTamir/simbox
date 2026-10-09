import { Navigate, Route, Routes } from 'react-router';
import { LoginPage } from '../auth/LoginPage';
import { RequireAuth } from '../auth/RequireAuth';
import { PageGate } from './PageGate';
import { PAGES } from './pages';
import { SignedIn } from './SignedIn';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<SignedIn />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          {PAGES.map((p) => (
            <Route key={p.key} path={p.path} element={<PageGate page={p} />} />
          ))}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}
