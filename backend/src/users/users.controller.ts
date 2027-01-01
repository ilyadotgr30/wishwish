import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Req } from '@nestjs/common';
import type { Request } from 'express';
import { parse, token } from '../common/http';
import { SessionsService } from '../sessions/sessions.service';
import { profileEditSchema } from './profile.schema';
import { UsersService } from './users.service';

@Controller('api')
export class UsersController {
  constructor(
    private readonly sessions: SessionsService,
    private readonly users: UsersService,
  ) {}

  @Get('me')
  async me(@Req() req: Request) {
    return this.users.profile(await this.sessions.current(token(req)));
  }

  @Get('profiles/:id')
  publicProfile(@Param('id', ParseUUIDPipe) id: string) {
    return this.users.publicProfile(id);
  }

  @Patch('me')
  async edit(@Req() req: Request, @Body() body: unknown) {
    const { id } = await this.sessions.current(token(req));
    return this.users.edit(id, parse(profileEditSchema, body));
  }
}
