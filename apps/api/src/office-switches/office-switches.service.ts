import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type ItemDetailDto, ObjectKind, type OfficeSwitchesApi, type SimsUser } from '@simbox/contracts';
import { Repository } from 'typeorm';
import { CreationPolicy } from '../access/creation.policy';
import { Errors } from '../common/errors';
import { HardwareModelCatalog } from '../core/hardware-model.catalog';
import { descriptionFor } from '../core/item-fields';
import { ItemLoader } from '../core/item-loader.service';
import { Room } from '../database/entities';
import { ItemDetailService } from '../items/item-detail.service';
import { ItemEditCheck } from '../items/item-edit.check';
import { SIMS } from '../sims-api/sims-api.tokens';
import { type CreateOfficeSwitchBody, type MoveOfficeSwitchBody } from './dto/office-switch.body';

/** Office switches live in office or storage rooms, never in a rack. */
@Injectable()
export class OfficeSwitchesService {
  constructor(
    @InjectRepository(Room) private readonly rooms: Repository<Room>,
    @Inject(SIMS.OfficeSwitches) private readonly officeSwitches: OfficeSwitchesApi,
    private readonly loader: ItemLoader,
    private readonly catalog: HardwareModelCatalog,
    private readonly policy: CreationPolicy,
    private readonly check: ItemEditCheck,
    private readonly details: ItemDetailService,
  ) {}

  async create(user: SimsUser, body: CreateOfficeSwitchBody): Promise<ItemDetailDto> {
    this.policy.assert(user, 'officeSwitch');
    await this.roomThatHolds(body.roomId);
    const model = await this.catalog.forKind(body.hardwareModelId, ObjectKind.OfficeSwitch);
    const created = await this.officeSwitches.create({
      name: body.name.trim(),
      description: descriptionFor(body.description, model?.description),
      roomId: body.roomId,
      hardwareModelId: model?.id ?? null,
      portCount: model ? (model.portCount ?? 0) : (body.portCount ?? 0),
      ip: body.ip.trim(),
      mac: body.mac.trim(),
      centerIds: body.centerIds,
      tagIds: body.tagIds,
    });
    return this.details.of(user, created);
  }

  async move(user: SimsUser, id: string, body: MoveOfficeSwitchBody): Promise<void> {
    this.check.assertCanEdit(user, await this.loader.full(ObjectKind.OfficeSwitch, id));
    await this.roomThatHolds(body.roomId);
    await this.officeSwitches.moveToRoom(id, body.roomId, body.mode);
  }

  async disconnectAll(user: SimsUser, id: string): Promise<void> {
    this.check.assertCanEdit(user, await this.loader.full(ObjectKind.OfficeSwitch, id));
    await this.officeSwitches.disconnectAll(id);
  }

  private async roomThatHolds(roomId: string): Promise<Room> {
    const room = await this.rooms.findOneBy({ id: roomId });
    if (!room) throw Errors.notFound('That room no longer exists.');
    this.policy.assertHolds('officeSwitch', room.roomType);
    return room;
  }
}
