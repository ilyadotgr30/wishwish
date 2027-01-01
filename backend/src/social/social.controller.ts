import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { z } from 'zod';
import { parse, token } from '../common/http';
import { SessionsService } from '../sessions/sessions.service';
import { SocialService } from './social.service';

@Controller('api')
export class SocialController {
  constructor(
    private sessions: SessionsService,
    private social: SocialService,
  ) {}
  private async owner(req: Request) {
    return (await this.sessions.current(token(req))).id;
  }
  @Post('contacts/search')
  async search(@Req() req: Request, @Body() body: unknown) {
    return this.social.search(
      await this.owner(req),
      parse(z.strictObject({ query: z.string().trim().min(1).max(64) }), body).query,
    );
  }
  @Post('contacts/:code')
  async add(@Req() req: Request, @Param('code') code: string) {
    return this.social.act(await this.owner(req), code, 'request');
  }
  @Post('social/:code')
  async act(@Req() req: Request, @Param('code') code: string, @Body() body: unknown) {
    const { action } = parse(
      z.strictObject({
        action: z.enum(['request', 'accept', 'decline', 'cancel', 'follow', 'unfollow']),
      }),
      body,
    );
    return this.social.act(await this.owner(req), code, action);
  }
  @Delete('contacts/:id')
  async forget(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string) {
    return this.social.remove(await this.owner(req), id);
  }
  @Get('notifications')
  async unread(@Req() req: Request) {
    return this.social.unread(await this.owner(req));
  }
  @Post('notifications/read')
  async read(@Req() req: Request, @Body() body: unknown) {
    const { ids } = parse(z.strictObject({ ids: z.array(z.uuid()).max(50) }), body);
    return this.social.read(await this.owner(req), ids);
  }
}
