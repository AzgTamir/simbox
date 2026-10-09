import { type ItemDetailDto } from '@simbox/contracts';
import { type ReactNode, useState } from 'react';
import { EditItemDialog } from './EditItemDialog';

/** The drawer's action row: Edit plus the kind's own actions, or "View only." */
export function DetailActions({ detail, children }: { detail: ItemDetailDto; children?: ReactNode }) {
  const [editing, setEditing] = useState(false);
  if (!detail.canEdit) {
    return (
      <div className="dr-actions">
        <span className="hint">View only.</span>
      </div>
    );
  }
  return (
    <div className="dr-actions">
      <button className="btn sm" type="button" onClick={() => setEditing(true)}>
        Edit
      </button>
      {children}
      {editing && <EditItemDialog detail={detail} onClose={() => setEditing(false)} />}
    </div>
  );
}
