export interface RackDto {
  id: string;
  name: string;
  roomId: string;
  /** U1 is at the bottom. */
  uHeight: number;
  description: string | null;
  itemCount: number;
}
