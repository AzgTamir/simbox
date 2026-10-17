import { Body, Controller, Delete, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { type PlacementValidationDto, type RackElevationDto } from '@simbox/contracts';
import { CurrentUser } from '../auth/current-user.service';
import { MoveItemBody, PlaceItemBody, VersionQuery } from './dto/placement.body';
import { RackElevationsService } from './rack-elevations.service';

@Controller('rack-elevations')
export class RackElevationsController {
  constructor(
    private readonly elevations: RackElevationsService,
    private readonly currentUser: CurrentUser,
  ) {}

  /** Read-only: same body as place; answers the rules' validation result, changes nothing. */
  @Post('validate-placement')
  @HttpCode(200)
  async validatePlacement(@Body() body: PlaceItemBody): Promise<PlacementValidationDto> {
    return this.elevations.validatePlacement(await this.currentUser.get(), body);
  }

  @Post()
  async place(@Body() body: PlaceItemBody): Promise<RackElevationDto> {
    return this.elevations.place(await this.currentUser.get(), body);
  }

  @Patch(':id')
  async move(@Param('id') id: string, @Body() body: MoveItemBody): Promise<RackElevationDto> {
    return this.elevations.move(await this.currentUser.get(), id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id') id: string, @Query() query: VersionQuery): Promise<void> {
    await this.elevations.remove(await this.currentUser.get(), id, query.version);
  }
}
