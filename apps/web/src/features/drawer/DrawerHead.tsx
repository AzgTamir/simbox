/** Kind, the item's name (the drawer's one h2) and a close button. */
export function DrawerHead({ eyebrow, title, onClose }: { eyebrow: string; title: string; onClose: () => void }) {
  return (
    <div className="dr-head">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      <button className="icon-btn" type="button" aria-label="Close" onClick={onClose}>
        ×
      </button>
    </div>
  );
}
