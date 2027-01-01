import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, type User } from '@prisma/client';
import type { Profile, ProfileEdit, PublicProfile } from '@wishwish/contracts';
import { PrismaService } from '../database/prisma.service';
import { StorageService } from '../storage/storage.service';
import type { Identity } from './identity';

@Injectable()
export class UsersService {
  constructor(
    private readonly db: PrismaService,
    private readonly storage: StorageService,
  ) {}
  async profile(user: User): Promise<Profile> {
    return {
      id: user.id,
      publicId: user.publicId,
      name: user.displayName ?? user.telegramName ?? user.email?.split('@')[0] ?? 'wishwish',
      bio: user.bio,
      email: user.email,
      telegramId: user.telegramId,
      username: user.username,
      photoUrl: (await this.storage.read(user.objectKey)) ?? user.photoUrl,
      telegramPhotoUrl: user.photoUrl,
      hasAvatar: !!user.objectKey,
      birthday:
        user.birthDay && user.birthMonth
          ? { day: user.birthDay, month: user.birthMonth, year: user.birthYear ?? undefined }
          : null,
      isPublic: user.isPublic,
    };
  }

  async publicProfile(id: string): Promise<PublicProfile> {
    const user = await this.db.user.findFirst({
      where: { id, isPublic: true },
      select: {
        displayName: true,
        telegramName: true,
        bio: true,
        objectKey: true,
        photoUrl: true,
        birthDay: true,
        birthMonth: true,
      },
    });
    if (!user) throw new NotFoundException();
    return {
      name: user.displayName ?? user.telegramName ?? 'wishwish',
      bio: user.bio,
      photoUrl: (await this.storage.read(user.objectKey)) ?? user.photoUrl,
      birthday:
        user.birthDay && user.birthMonth ? { day: user.birthDay, month: user.birthMonth } : null,
    };
  }

  async edit(id: string, fields: Partial<ProfileEdit>) {
    const { birthday, avatar } = fields;
    const updated = await this.db.user.update({
      where: { id },
      data: {
        displayName: fields.name,
        bio: fields.bio,
        isPublic: fields.isPublic,
        objectKey: await this.storage.store(avatar),
        ...(birthday !== undefined && {
          birthDay: birthday?.day ?? null,
          birthMonth: birthday?.month ?? null,
          birthYear: birthday?.year ?? null,
        }),
      },
    });
    return this.profile(updated);
  }

  // Linking is explicit. Never merge accounts or replace an existing login method.
  async link(user: User, identity: Identity) {
    const vacant = 'email' in identity ? { email: null } : { telegramId: null };
    try {
      return this.profile(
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
