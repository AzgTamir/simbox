/** RackSlotOwnership. The only responses that carry `projectId` (lab setup only). */
export interface RackSpaceDto {
  id: string;
  rackId: string;
  startU: number;
  height: number;
  projectId: string;
  note: string | null;
}

export interface CreateRackSpaceRequest {
  rackId: string;
  startU: number;
  height: number;
  projectId: string;
  note?: string | null;
}

export type UpdateRackSpaceRequest = Partial<CreateRackSpaceRequest>;
