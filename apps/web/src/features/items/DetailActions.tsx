import { type ItemDetailDto } from '@simbox/contracts';
import { type ReactNode, useState } from 'react';
import { EditItemDialog } from './EditItemDialog';
import { Button } from '../../ui/Button';
import { Tools } from '../../ui/layout';

/** The drawer's action row: Edit plus the kind's own actions, or "View only." */
export function DetailActions({ detail, children }: { detail: ItemDetailDto; children?: ReactNode }) {
  const [editing, setEditing] = useState(false);
  if (!detail.canEdit) {
    return (
      <Tools mb="14px">
        <span className="hint">View only.</span>
      </Tools>
    );
  }
  return (
    <Tools mb="14px">
      <Button small onClick={() => setEditing(true)}>
        Edit
      </Button>
      {children}
      {editing && <EditItemDialog detail={detail} onClose={() => setEditing(false)} />}
    </Tools>
  );
}
