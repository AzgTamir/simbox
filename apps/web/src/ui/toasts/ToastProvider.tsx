import { StatusCodes } from 'http-status-codes';
import { type ReactNode, useCallback, useMemo, useRef, useState } from 'react';
import { type ApiRequestError } from '../../api/api-error';
import { createContextWithRequiredProvider } from '../createContextWithRequiredProvider';
import { ErrorDetailsDialog } from './ErrorDetailsDialog';
import { Toaster } from './Toaster';

interface ToastOptions {
  bad?: boolean;
  title?: string;
  action?: { label: string; run: () => void };
}

export interface ToastItem extends ToastOptions {
  id: number;
  message: string;
  /** How long it stays unless hovered or focused. */
  ms: number;
}

interface ToastApi {
  show: (message: string, opts?: ToastOptions) => void;
  /** A red toast whose "Details" opens the failed request. */
  showError: (title: string, error: ApiRequestError) => void;
}

const MAX_TOASTS = 3;
const PLAIN_MS = 5_000;
/** A toast with a button stays longer: there is something to do. */
const WITH_ACTION_MS = 10_000;

const [ToastContext, useToast] = createContextWithRequiredProvider<ToastApi>('useToast', 'ToastProvider');

export { useToast };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [details, setDetails] = useState<ApiRequestError | null>(null);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => setItems((list) => list.filter((t) => t.id !== id)), []);

  const show = useCallback((message: string, opts: ToastOptions = {}) => {
    const toast = { ...opts, id: nextId.current++, message, ms: opts.action ? WITH_ACTION_MS : PLAIN_MS };
    setItems((list) => [...list, toast].slice(-MAX_TOASTS));
  }, []);

  const showError = useCallback(
    (title: string, error: ApiRequestError) => {
      if (error.status === StatusCodes.UNAUTHORIZED) return; // the sign-in page explains it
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
