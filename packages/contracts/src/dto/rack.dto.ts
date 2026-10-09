export interface RackDto {
  id: string;
  name: string;
  roomId: string;
  /** U1 is at the bottom. */
  uHeight: number;
  description: string | null;
  itemCount: number;
}

export interface CreateRackRequest {
  name: string;
  roomId: string;
  /** Default 42. */
  uHeight?: number;
  description?: string | null;
}

export interface UpdateRackRequest {
  name?: string;
  uHeight?: number;
  description?: string | null;
}
