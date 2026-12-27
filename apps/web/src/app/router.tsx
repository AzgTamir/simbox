import { Navigate, Route, Routes } from 'react-router';
import { LoginPage } from '../auth/LoginPage';
import { RequireAuth } from '../auth/RequireAuth';
import { PAGE_COMPONENTS } from './pageComponents';
import { PAGES } from './pages';
import { SignedIn } from './SignedIn';

/**
 * Gates before a page, outside in: RequireAuth (sign in first), SignedIn (drawer state), AppShell (layout, error
 * boundary, code-download skeleton), ShellGate (waits for the lookups), then the page.
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<SignedIn />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          {PAGES.map((p) => {
            const Page = PAGE_COMPONENTS[p.key];
            return <Route key={p.key} path={p.path} element={<Page />} />;
          })}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}
