import { Alert, AlertTitle, Stack } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { CloseButton } from '../CloseButton';
import { type ToastItem } from './ToastProvider';
import { Button } from '../Button';

/**
 * Short messages at the bottom of the screen. Red ones are errors.
 * Every toast, red or not, goes away by itself; hovering or focusing it holds the clock, so there is time to
 * read it, press Undo or open Details. The × closes it at once.
 */
export function Toaster({ items, onDismiss }: { items: ToastItem[]; onDismiss: (id: number) => void }) {
  return (
    <Stack
      id="toasts"
      gap={1}
      sx={{
        position: 'fixed',
        left: '50%',
        transform: 'translateX(-50%)',
        bottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
        zIndex: 1500,
        width: 'min(520px, calc(100vw - 32px))',
        pointerEvents: 'none',
      }}
    >
      {items.map((t) => (
        <Toast key={t.id} item={t} onDismiss={onDismiss} />
      ))}
    </Stack>
  );
}

function Toast({ item: t, onDismiss }: { item: ToastItem; onDismiss: (id: number) => void }) {
  const [held, setHeld] = useState(false);
  /** Time left; counted down while the toast is not held. */
  const left = useRef(t.ms);

  useEffect(() => {
    if (held) return;
    const startedAt = Date.now();
    const timer = setTimeout(() => onDismiss(t.id), left.current);
    return () => {
      clearTimeout(timer);
      left.current = Math.max(left.current - (Date.now() - startedAt), 0);
    };
  }, [held, onDismiss, t.id]);

  return (
    <Alert
      className={t.bad ? 'toast bad' : 'toast'}
      role={t.bad ? 'alert' : 'status'}
      severity={t.bad ? 'error' : 'success'}
      icon={false}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false);
      }}
      sx={{
        pointerEvents: 'auto',
        alignItems: 'center',
        bgcolor: 'text.primary',
        color: 'background.default',
        borderLeft: 4,
        borderColor: t.bad ? 'error.main' : 'success.main',
        boxShadow: 'var(--shadow)',
        '& .MuiAlert-message': { flex: 1 },
        '& .MuiAlert-action': { color: 'inherit', alignItems: 'center', gap: 1, ml: 1.5, p: 0 },
        '& .MuiIconButton-root, & .MuiButton-root, & .MuiButton-root:hover': {
          color: 'inherit',
          borderColor: 'currentColor',
          backgroundColor: 'transparent',
        },
      }}
      action={
        <>
          {t.action && (
            <Button
              small
              onClick={() => {
                onDismiss(t.id);
                t.action?.run();
              }}
            >
              {t.action.label}
            </Button>
          )}
          <CloseButton label="Dismiss" onClick={() => onDismiss(t.id)} />
        </>
      }
    >
      {t.title && <AlertTitle sx={{ mb: '2px', fontWeight: 600 }}>{t.title}</AlertTitle>}
      {t.message}
    </Alert>
  );
}
