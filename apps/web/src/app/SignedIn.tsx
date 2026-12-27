import { DrawerProvider } from '../features/drawer/DrawerProvider';
import { AppShell } from './layout/AppShell';

/** State that lives only while signed in: it starts empty after the next sign-in. */
export function SignedIn() {
  return (
    <DrawerProvider>
      <AppShell />
    </DrawerProvider>
  );
}
