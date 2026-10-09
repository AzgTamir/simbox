/** A device that isn't racked and isn't on an office switch. */
export interface FloatingDeviceDto {
  id: string;
  name: string;
  description: string;
  projectId: string | null;
  hardwareModelId: string | null;
  uHeight: number;
  claimedTime: string | null;
  canEdit: boolean;
}
