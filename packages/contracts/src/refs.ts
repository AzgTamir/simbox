/** A thing that only needs an id and a display name in SimBox. */
export interface Ref {
  id: string;
  name: string;
}

export type Site = Ref;
export type Project = Ref;
export type Center = Ref;
export type Network = Ref;
export type Tag = Ref;

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
