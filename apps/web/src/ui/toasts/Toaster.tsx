import { type ToastItem } from './ToastProvider';

/** Short messages at the bottom of the screen. Red ones are errors. */
export function Toaster({ items, onDismiss }: { items: ToastItem[]; onDismiss: (id: number) => void }) {
  return (
    <div id="toasts">
      {items.map((t) => (
        <div key={t.id} className={t.bad ? 'toast bad' : 'toast'} role={t.bad ? 'alert' : 'status'}>
          <span>
            {t.title && <b>{t.title}</b>}
            {t.message}
          </span>
          {t.action && (
            <button
              className="btn sm"
              type="button"
              onClick={() => {
                onDismiss(t.id);
                t.action?.run();
              }}
            >
              {t.action.label}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
