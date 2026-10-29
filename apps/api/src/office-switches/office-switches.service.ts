import { Inject, Injectable } from '@nestjs/common';
import { type OfficeSwitchCardDto, type OfficeSwitchesApi } from '@simbox/contracts';
import { SIMS } from '../sims-api/sims-api.tokens';
import { OfficeSwitchCardBuilder } from './office-switch-card.builder';

/** Office switches have no room and never go in a rack. They live on their own page. */
@Injectable()
export class OfficeSwitchesService {
  constructor(
    @Inject(SIMS.OfficeSwitches) private readonly officeSwitches: OfficeSwitchesApi,
    private readonly cards: OfficeSwitchCardBuilder,
  ) {}

  /** Every office switch you can see, each with what is plugged into it. */
  async list(): Promise<OfficeSwitchCardDto[]> {
    return this.cards.build(await this.officeSwitches.list());
  }
}
