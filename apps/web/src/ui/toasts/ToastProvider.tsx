import { createContext, type ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { type ApiRequestError } from '../../api/api-error';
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
}

interface ToastApi {
  show: (message: string, opts?: ToastOptions) => void;
  /** A red toast for a background action (drag, unplug, remove, undo). "Details" opens the request. */
  showError: (title: string, error: ApiRequestError) => void;
}

const MAX = 3;
const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [details, setDetails] = useState<ApiRequestError | null>(null);
  const next = useRef(1);

  const dismiss = useCallback((id: number) => setItems((list) => list.filter((t) => t.id !== id)), []);

  const show = useCallback(
    (message: string, opts: ToastOptions = {}) => {
      const id = next.current++;
      setItems((list) => [...list, { ...opts, id, message }].slice(-MAX));
      setTimeout(() => dismiss(id), opts.action ? 10_000 : 5_000);
    },
    [dismiss],
  );

  const showError = useCallback(
    (title: string, error: ApiRequestError) => {
      if (error.status === 401) return; // the sign-in page explains it
      show(error.message, { bad: true, title, action: { label: 'Details', run: () => setDetails(error) } });
    },
    [show],
  );

  const api = useMemo(() => ({ show, showError }), [show, showError]);
  return (
    <ToastContext.Provider value={api}>
      {children}
      <Toaster items={items} onDismiss={dismiss} />
      {details && <ErrorDetailsDialog error={details} onClose={() => setDetails(null)} />}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast needs <ToastProvider>');
  return ctx;
}
