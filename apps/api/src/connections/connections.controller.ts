import { Body, Controller, Delete, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { type ConnectOptionsDto } from '@simbox/contracts';
import { CurrentUser } from '../auth/current-user.service';
import { ConnectOptionsService } from './connect-options.service';
import { ConnectionsService } from './connections.service';
import { ConnectOptionsQuery, PortLinkBody } from './dto/connection.body';

@Controller()
export class ConnectionsController {
  constructor(
    private readonly connections: ConnectionsService,
    private readonly options: ConnectOptionsService,
    private readonly currentUser: CurrentUser,
  ) {}

  @Get('devices/:id/connect-options')
  async connectOptions(@Param('id') id: string, @Query() query: ConnectOptionsQuery): Promise<ConnectOptionsDto> {
    return this.options.forPort(await this.currentUser.get(), id, query.port);
  }

  @Post('connections')
  @HttpCode(204)
  async connect(@Body() body: PortLinkBody): Promise<void> {
    await this.connections.connect(await this.currentUser.get(), body);
  }

  @Delete('connections')
  @HttpCode(204)
  async disconnect(@Body() body: PortLinkBody): Promise<void> {
    await this.connections.disconnect(await this.currentUser.get(), body);
  }
}
