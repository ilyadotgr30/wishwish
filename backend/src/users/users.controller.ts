import { Body, Controller, Get, Patch, Req } from '@nestjs/common';
import type { Request } from 'express';
import { z } from 'zod';
import { parse, token } from '../common/http';
import { SessionsService } from '../sessions/sessions.service';
import { profile, UsersService } from './users.service';

const edit = z
  .strictObject({
    name: z.string().trim().min(1).max(60).optional(),
    bio: z.string().trim().max(300).optional(),
  })
  .refine((data) => Object.keys(data).length > 0);

@Controller('api/me')
export class UsersController {
  constructor(
    private readonly sessions: SessionsService,
    private readonly users: UsersService,
  ) {}

  @Get()
  async me(@Req() req: Request) {
    return profile(await this.sessions.current(token(req)));
  }

  @Patch()
  async edit(@Req() req: Request, @Body() body: unknown) {
    const { id } = await this.sessions.current(token(req));
    return this.users.edit(id, parse(edit, body));
  }
}
