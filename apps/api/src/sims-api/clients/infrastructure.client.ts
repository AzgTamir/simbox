import { Injectable } from '@nestjs/common';
import {
  type CreateDcSwitch,
  type CreatePdu,
  type CreateSerialSwitch,
  type DcSwitchItem,
  type InfrastructureApi,
  type InfrastructureKind,
  type Item,
  type PduItem,
  type SerialSwitchItem,
  type UpdateSwitch,
} from '@simbox/contracts';
import { SIMS_API_CALL } from '../sims-api-call';

/** InfrastructureApi against your API (SIMS): DC switches, serial switches, PDUs. Shapes in packages/contracts/src/items. */
@Injectable()
export class SimsInfrastructureClient implements InfrastructureApi {
  /**
   * Sends: CreateDcSwitch { name, description, hardwareModelId | null, zoneId | null, ip, portCount (ports 1…N) }.
   *   JWT: forward RequestContext.token().
   * Expects: the new DcSwitchItem.
   */
  async createDcSwitch(input: CreateDcSwitch): Promise<DcSwitchItem> {
    return SIMS_API_CALL(); // SIMS create DC switch (DeviceSwitch) + its ports
  }

  /**
   * Sends: CreateSerialSwitch { name (Hostname), description, hardwareModelId | null, zoneId | null, portCount }.
   *   JWT: forward RequestContext.token().
   * Expects: the new SerialSwitchItem.
   */
  async createSerialSwitch(input: CreateSerialSwitch): Promise<SerialSwitchItem> {
    return SIMS_API_CALL(); // SIMS create serial switch + its ports
  }

  /**
   * Sends: CreatePdu { name (Hostname), description, hardwareModelId | null, zoneId | null, outletCount }.
   *   JWT: forward RequestContext.token().
   * Expects: the new PduItem with outlets 1…N.
   */
  async createPdu(input: CreatePdu): Promise<PduItem> {
    return SIMS_API_CALL(); // SIMS create PDU (PowerDistributionUnit) + its outlets
  }

  /**
   * Sends: kind (dcSwitch | serialSwitch | pdu), id, UpdateSwitch { name?, description?, centerIds?, tagIds?,
   *   hardwareModelId? }. JWT: forward RequestContext.token().
   * Expects: the updated item (DcSwitchItem | SerialSwitchItem | PduItem).
   */
  async update(kind: InfrastructureKind, id: string, patch: UpdateSwitch): Promise<Item> {
    return SIMS_API_CALL(); // SIMS update a DC switch, serial switch or PDU
  }
}
