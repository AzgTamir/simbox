import { Controller, Get } from '@nestjs/common';
import { type OfficeSwitchCardDto } from '@simbox/contracts';
import { OfficeSwitchesService } from './office-switches.service';

@Controller('office-switches')
export class OfficeSwitchesController {
  constructor(private readonly officeSwitches: OfficeSwitchesService) {}

  @Get()
  list(): Promise<OfficeSwitchCardDto[]> {
    return this.officeSwitches.list();
  }
}
