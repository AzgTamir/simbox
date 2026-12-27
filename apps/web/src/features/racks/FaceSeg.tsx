import { RackFace } from '@simbox/contracts';
import { Seg } from '../../ui/Seg';

export type ViewFace = RackFace.Front | RackFace.Rear;

const FACE_CHOICES: { value: ViewFace; label: string }[] = [
  { value: RackFace.Front, label: 'Front' },
  { value: RackFace.Rear, label: 'Rear' },
];

/** Anything but "rear" is the front. */
export const parseFace = (v: string | null): ViewFace => (v === RackFace.Rear ? RackFace.Rear : RackFace.Front);

export function FaceSeg({ value, onChange }: { value: ViewFace; onChange: (f: ViewFace) => void }) {
  return <Seg label="Rack face" value={value} choices={FACE_CHOICES} onChange={onChange} />;
}
