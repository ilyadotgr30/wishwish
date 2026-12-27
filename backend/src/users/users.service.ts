import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma, type User } from '@prisma/client';
import type { Profile, ProfileEdit } from '@wishwish/contracts';
import { PrismaService } from '../database/prisma.service';
import type { Identity } from './identity';

export function profile(user: User): Profile {
  return {
    id: user.id,
    name: user.displayName ?? user.telegramName ?? user.email?.split('@')[0] ?? 'wishwish',
    bio: user.bio,
    email: user.email,
    telegramId: user.telegramId,
    username: user.username,
    photoUrl: user.photoUrl,
  };
}

@Injectable()
export class UsersService {
  constructor(private readonly db: PrismaService) {}

  async edit(id: string, fields: Partial<ProfileEdit>) {
    return profile(
      await this.db.user.update({
        where: { id },
        data: { displayName: fields.name, bio: fields.bio },
      }),
    );
  }

  // Linking is explicit. Never merge accounts or replace an existing login method.
  async link(user: User, identity: Identity) {
    const vacant = 'email' in identity ? { email: null } : { telegramId: null };
    try {
      return profile(
        await this.db.user.update({
          where: { id: user.id, AND: vacant },
          data: identity,
        }),
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        ['P2002', 'P2025'].includes(error.code)
      )
        throw new ConflictException();
      throw error;
    }
  }
}
