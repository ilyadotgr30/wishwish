import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';

import { parse, token } from '../common/http';
import { SessionsService } from '../sessions/sessions.service';
import { listSchema, wishSchema } from './schema';
import { WishlistsService } from './wishlists.service';

@Controller('api')
export class WishlistsController {
  constructor(
    private readonly sessions: SessionsService,
    private readonly service: WishlistsService,
  ) {}
  private async owner(req: Request) {
    return (await this.sessions.current(token(req))).id;
  }
  @Get('library')
  async library(@Req() req: Request) {
    return this.service.library(await this.owner(req));
  }
  @Get('friends/:publicId')
  async friend(@Req() req: Request, @Param('publicId') publicId: string) {
    return this.service.friendProfile(await this.owner(req), publicId);
  }
  @Get('shared/:id')
  open(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.open(id);
  }
  @Get('profiles/:id/lists')
  publicLists(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.publicLists(id);
  }
  @Post('lists')
  async create(@Req() req: Request, @Body() body: unknown) {
    return this.service.save(await this.owner(req), parse(listSchema, body));
  }
  @Patch('lists/:id')
  async edit(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string, @Body() body: unknown) {
    return this.service.save(await this.owner(req), parse(listSchema, body), id);
  }
  @Delete('lists/:id')
  async remove(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(await this.owner(req), id);
  }
  @Post('wishes')
  async wish(@Req() req: Request, @Body() body: unknown) {
    return this.service.saveWish(await this.owner(req), parse(wishSchema, body));
  }
  @Patch('wishes/:id')
  async editWish(
    @Req() req: Request,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    return this.service.saveWish(await this.owner(req), parse(wishSchema, body), id);
  }
  @Delete('wishes/:id')
  async removeWish(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string) {
    return this.service.removeWish(await this.owner(req), id);
  }
}
