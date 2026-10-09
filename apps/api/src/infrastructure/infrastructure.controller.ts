import { Body, Controller, Param, Post } from '@nestjs/common';
import { type InfrastructureKind, type ItemDetailDto } from '@simbox/contracts';
import { CurrentUser } from '../auth/current-user.service';
import { KindParamPipe } from '../object-kinds/kind-param.pipe';
import { CreateInfrastructureBody } from './dto/infrastructure.body';
import { INFRASTRUCTURE_KIND_LIST } from './infrastructure-kinds';
import { InfrastructureService } from './infrastructure.service';

@Controller('infrastructure')
export class InfrastructureController {
  constructor(
    private readonly infrastructure: InfrastructureService,
    private readonly currentUser: CurrentUser,
  ) {}

  @Post(':kind')
  async create(
    @Param('kind', new KindParamPipe(INFRASTRUCTURE_KIND_LIST)) kind: InfrastructureKind,
    @Body() body: CreateInfrastructureBody,
  ): Promise<ItemDetailDto> {
    return this.infrastructure.create(await this.currentUser.get(), kind, body);
  }
}
