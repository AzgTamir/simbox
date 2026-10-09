import { type InfrastructureApi, type InfrastructureKind, type Item, ObjectKind } from '@simbox/contracts';

/** What every new DC switch, serial switch or PDU starts from. */
export interface NewInfrastructure {
  name: string;
  description: string;
  hardwareModelId: string | null;
  /** Ports for switches, outlets for PDUs. */
  count: number;
  ip: string;
}

interface InfrastructureKindSpec {
  /** PDUs count outlets; switches count ports. */
  countFrom(model: { portCount: number | null; outletCount: number | null }): number | null;
  requested(body: { portCount?: number; outletCount?: number }): number | undefined;
  create(api: InfrastructureApi, input: NewInfrastructure): Promise<Item>;
  /** A stand-in for the not-yet-created item, so the placement rules can run before SIMS creates it. */
  draft(input: NewInfrastructure): Item;
}

const DRAFT_ID = 'new-item';
const base = (i: NewInfrastructure) => ({
  id: DRAFT_ID,
  name: i.name,
  description: i.description,
  mandalabId: null,
  hardwareModelId: i.hardwareModelId,
});

/** One entry per kind created through POST /infrastructure/:kind. */
export const INFRASTRUCTURE_KINDS: Record<InfrastructureKind, InfrastructureKindSpec> = {
  [ObjectKind.DcSwitch]: {
    countFrom: (m) => m.portCount,
    requested: (b) => b.portCount,
    create: (api, i) =>
      api.createDcSwitch({
        name: i.name,
        description: i.description,
        hardwareModelId: i.hardwareModelId,
        zoneId: null,
        ip: i.ip,
        portCount: i.count,
      }),
    draft: (i) => ({ ...base(i), kind: ObjectKind.DcSwitch, type: '', ip: i.ip, zoneId: null, tagIds: [], ports: [] }),
  },
  [ObjectKind.SerialSwitch]: {
    countFrom: (m) => m.portCount,
    requested: (b) => b.portCount,
    create: (api, i) =>
      api.createSerialSwitch({
        name: i.name,
        description: i.description,
        hardwareModelId: i.hardwareModelId,
        zoneId: null,
        portCount: i.count,
      }),
    draft: (i) => ({ ...base(i), kind: ObjectKind.SerialSwitch, type: '', zoneId: null, tagIds: [], ports: [] }),
  },
  [ObjectKind.Pdu]: {
    countFrom: (m) => m.outletCount,
    requested: (b) => b.outletCount,
    create: (api, i) =>
      api.createPdu({
        name: i.name,
        description: i.description,
        hardwareModelId: i.hardwareModelId,
        zoneId: null,
        outletCount: i.count,
      }),
    draft: (i) => ({ ...base(i), kind: ObjectKind.Pdu, zoneId: null, outlets: [] }),
  },
};

export const INFRASTRUCTURE_KIND_LIST = Object.keys(INFRASTRUCTURE_KINDS) as InfrastructureKind[];
