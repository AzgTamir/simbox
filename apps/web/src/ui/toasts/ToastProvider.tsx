import { type ReactNode, useCallback, useMemo, useRef, useState } from 'react';
import { type ApiRequestError } from '../../api/api-error';
import { createContextWithRequiredProvider } from '../createContextWithRequiredProvider';
import { ErrorDetailsDialog } from './ErrorDetailsDialog';
import { Toaster } from './Toaster';

export interface ToastAction {
  label: string;
  run: () => void;
}

export interface ToastOptions {
  bad?: boolean;
  title?: string;
  action?: ToastAction;
}

export interface ToastItem extends ToastOptions {
  id: number;
  message: string;
  /** How long it stays, in ms, unless it is hovered or focused. Every toast has one. */
  ms: number;
}

interface ToastApi {
  show: (message: string, opts?: ToastOptions) => void;
  /** A red toast for a background action (drag, unplug, remove, undo). "Details" opens the request. */
  showError: (title: string, error: ApiRequestError) => void;
}

const MAX = 3;
/** A toast with a button (Undo, Details) stays longer: there is something to do. */
const PLAIN_MS = 5_000;
const WITH_ACTION_MS = 10_000;
const [ToastContext, useToast] = createContextWithRequiredProvider<ToastApi>('useToast', 'ToastProvider');

export { useToast };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [details, setDetails] = useState<ApiRequestError | null>(null);
  const next = useRef(1);

  const dismiss = useCallback((id: number) => setItems((list) => list.filter((t) => t.id !== id)), []);

  const show = useCallback((message: string, opts: ToastOptions = {}) => {
    const id = next.current++;
    const ms = opts.action ? WITH_ACTION_MS : PLAIN_MS;
    setItems((list) => [...list, { ...opts, id, message, ms }].slice(-MAX));
  }, []);

  const showError = useCallback(
    (title: string, error: ApiRequestError) => {
      if (error.status === 401) return; // the sign-in page explains it
      show(error.message, { bad: true, title, action: { label: 'Details', run: () => setDetails(error) } });
    },
    [show],
  );

  const api = useMemo(() => ({ show, showError }), [show, showError]);
  return (
    <ToastContext value={api}>
      {children}
      <Toaster items={items} onDismiss={dismiss} />
      {details && <ErrorDetailsDialog error={details} onClose={() => setDetails(null)} />}
    </ToastContext>
  );
}
