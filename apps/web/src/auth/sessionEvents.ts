/** The HTTP client reports a 401 here; the session provider listens and sends you to sign in. */
type Listener = () => void;

const listeners = new Set<Listener>();

export function onSessionEnded(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function reportSessionEnded(): void {
  listeners.forEach((l) => l());
}
