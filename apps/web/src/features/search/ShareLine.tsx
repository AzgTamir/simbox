import { plural } from '../../ui/format';
import { useToast } from '../../ui/toasts/ToastProvider';

/** "3 results · link to this search", with Copy link. */
export function ShareLine({ total, link }: { total: number; link: string }) {
  const toast = useToast();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${link}`);
      toast.show('Link copied.');
    } catch {
      toast.show('Copying is blocked here. Select the link and copy it.');
    }
  };
  return (
    <div className="share">
      <span className="muted">{plural(total, 'result')} · link to this search</span>
      <code id="share-link">{link}</code>
      <button className="btn sm" type="button" onClick={() => void copy()}>
        Copy link
      </button>
    </div>
  );
}
