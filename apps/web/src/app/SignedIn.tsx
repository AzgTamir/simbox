import { CarryProvider } from '../features/carry/CarryProvider';
import { DrawerProvider } from '../features/drawer/DrawerProvider';
import { AppShell } from './layout/AppShell';

/** Everything that lives only while you're signed in: it all starts empty after the next sign-in. */
export function SignedIn() {
  return (
    <DrawerProvider>
      <CarryProvider>
        <AppShell />
      </CarryProvider>
    </DrawerProvider>
  );
}
