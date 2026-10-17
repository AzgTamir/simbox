import { type ItemDetailDto } from '@simbox/contracts';
import { useState } from 'react';
import { usePutInRack } from '../carry/usePutInRack';
import { MoveDialog } from '../racks/MoveDialog';
import { subjectFromDetail } from '../racks/subject';
import { usePlaceItem } from '../racks/usePlaceItem';
import { Button } from '../../ui/Button';

/** Move… and Take out of rack for racked items; Put in a rack for the rest. */
export function PlaceActions({ detail }: { detail: ItemDetailDto }) {
  const [moving, setMoving] = useState(false);
  const [busy, setBusy] = useState(false);
  const place = usePlaceItem();
  const putInRack = usePutInRack();
  const subject = subjectFromDetail(detail);

  const takeOut = async () => {
    setBusy(true);
    await place(subject, null);
    setBusy(false);
  };
  const putIn = () => {
    if (!putInRack(subject)) setMoving(true);
  };

  return (
    <>
      {subject.from ? (
        <>
          <Button small onClick={() => setMoving(true)}>
            Move…
          </Button>
          <Button small disabled={busy} onClick={() => void takeOut()}>
            Take out of rack
          </Button>
        </>
      ) : (
        <Button small onClick={putIn}>
          Put in a rack
        </Button>
      )}
      {moving && <MoveDialog subject={subject} onClose={() => setMoving(false)} />}
    </>
  );
}
