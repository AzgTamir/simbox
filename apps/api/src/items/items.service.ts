import { Injectable } from '@nestjs/common';
import { type ItemDetailDto, ObjectKind, type SimsUser } from '@simbox/contracts';
import { HardwareModelCatalog } from '../core/hardware-model.catalog';
import { ItemLoader } from '../core/item-loader.service';
import { type UpdateItemBody } from './dto/update-item.body';
import { ItemEditCheck } from './item-edit.check';
import { ItemDetailService } from './item-detail.service';
import { ItemWriter } from './item-writer.service';

@Injectable()
export class ItemsService {
  constructor(
    private readonly loader: ItemLoader,
    private readonly details: ItemDetailService,
    private readonly writer: ItemWriter,
    private readonly check: ItemEditCheck,
    private readonly catalog: HardwareModelCatalog,
  ) {}

  get(user: SimsUser, kind: ObjectKind, id: string): Promise<ItemDetailDto> {
    return this.details.get(user, kind, id);
  }

  async update(user: SimsUser, kind: ObjectKind, id: string, body: UpdateItemBody): Promise<ItemDetailDto> {
    const item = await this.loader.full(kind, id);
    this.check.assertCanEdit(user, item);
    if (
      kind === ObjectKind.Device &&
      body.projectId !== undefined &&
      body.projectId !== (item as { projectId: string | null }).projectId
    ) {
      this.check.assertCanMoveToProject(user, body.projectId);
    }
    if (body.hardwareModelId !== undefined) await this.catalog.forKind(body.hardwareModelId, kind);
    const updated = await this.writer.update(kind, id, { ...body, name: body.name?.trim() });
    return this.details.of(user, updated);
  }
}
