import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { EventKind, Prisma } from '@prisma/client';
import type { SocialAction } from '@wishwish/contracts';
import { z } from 'zod';
import { LimitsService } from '../auth/limits.service';
import { PrismaService } from '../database/prisma.service';
import { StorageService } from '../storage/storage.service';
import { TelegramService } from '../telegram/telegram.service';

const names = {
  publicId: true,
  displayName: true,
  telegramName: true,
  photoUrl: true,
  objectKey: true,
  isPublic: true,
};
type Identity = Prisma.UserGetPayload<{ select: typeof names }>;
const name = (u: Identity) => u.displayName ?? u.telegramName ?? 'wishwish';
const messages = {
  REQUEST: 'Новая заявка в друзья',
  ACCEPT: 'Заявка в друзья принята',
  FOLLOW: 'Новый подписчик',
};
@Injectable()
export class SocialService {
  constructor(
    private db: PrismaService,
    private limits: LimitsService,
    private storage: StorageService,
    private telegram: TelegramService,
  ) {}
  private async person(u: Identity, trusted = false) {
    const show = trusted || u.isPublic;
    return {
      publicId: u.publicId,
      name: name(u),
      isPublic: u.isPublic,
      photoUrl: show ? ((await this.storage.read(u.objectKey)) ?? u.photoUrl) : null,
    };
  }
  async network(id: string) {
    const user = await this.db.user.findUniqueOrThrow({
      where: { id },
      select: {
        contacts: { select: { id: true, friend: { select: names } } },
        invitations: { select: { sender: { select: names } } },
        requests: { select: { recipient: { select: names } } },
        following: { select: { target: { select: names } } },
        followers: { select: { follower: { select: names } } },
        notifications: {
          orderBy: [{ read: 'asc' }, { createdAt: 'desc' }],
          take: 50,
          include: { actor: { select: names } },
        },
      },
    });
    return {
      contacts: await Promise.all(
        user.contacts.map(async (c) => ({ ...(await this.person(c.friend, true)), id: c.id })),
      ),
      requests: await Promise.all(user.invitations.map((x) => this.person(x.sender))),
      sent: await Promise.all(user.requests.map((x) => this.person(x.recipient))),
      following: await Promise.all(user.following.map((x) => this.person(x.target))),
      followers: await Promise.all(user.followers.map((x) => this.person(x.follower))),
      notices: user.notifications.map((n) => ({
        id: n.id,
        kind: n.kind,
        createdAt: n.createdAt.toISOString(),
        read: n.read,
        publicId: n.actor.publicId,
        name: name(n.actor),
      })),
    };
  }
  unread(recipientId: string) {
    return this.db.notice.count({ where: { recipientId, read: false } });
  }
  read(recipientId: string, ids: string[]) {
    return this.db.notice.updateMany({
      where: { recipientId, id: { in: ids } },
      data: { read: true },
    });
  }
  private identifier(value: string) {
    if (z.uuid().safeParse(value).success) return { friendCode: value };
    if (/^WW-[A-F0-9]{12}$/i.test(value)) return { publicId: value.toUpperCase() };
    return null;
  }

  async search(ownerId: string, value: string) {
    await this.limits.limitRequests(`friend-search:${ownerId}`, 60, 30);
    let where = this.identifier(value);
    if (!where) {
      if (!/^@?[a-zA-Z][a-zA-Z0-9_]{0,31}$/.test(value)) throw new BadRequestException();
      const username = value.replace(/^@/, '').toLowerCase();
      const matches = await this.db.$queryRaw<
        { publicId: string }[]
      >`SELECT "publicId" FROM "User" WHERE lower("username") = ${username} AND "telegramId" IS NOT NULL LIMIT 2`;
      if (matches.length > 1) return { ambiguous: true, person: null };
      if (!matches[0]) return { person: null };
      where = { publicId: matches[0].publicId };
    }
    const user = await this.db.user.findUnique({ where, select: names });
    return { person: user ? await this.person(user) : null };
  }

  async act(id: string, value: string, action: SocialAction) {
    await this.limits.limitRequests(`social:${id}`, 60, 30);
    const where = this.identifier(value);
    if (!where) throw new BadRequestException();
    const other = await this.db.user.findUnique({
      where,
      select: { id: true, telegramId: true, isPublic: true },
    });
    if (!other) throw new NotFoundException();
    const target = other.id;
    if (id === target) throw new BadRequestException();
    const kind = await this.db.$transaction(async (tx) => {
      // Serialize opposite requests for this pair in a stable order.
      await this.lock(tx, id, target);
      const outgoing = { senderId: id, recipientId: target };
      const incoming = { senderId: target, recipientId: id };
      const follow = { followerId: id, targetId: target };
      let kind: EventKind;
      if (action === 'cancel' || action === 'decline') {
        await tx.friendRequest.deleteMany({ where: action === 'cancel' ? outgoing : incoming });
        return null;
      }
      if (action === 'unfollow') {
        await tx.follow.deleteMany({ where: follow });
        return null;
      }
      if (action === 'follow') {
        if (!other.isPublic) throw new BadRequestException();
        if (!(await tx.follow.createMany({ data: [follow], skipDuplicates: true })).count)
          return null;
        kind = 'FOLLOW';
      } else {
        const pair = { ownerId: id, friendId: target };
        if (await tx.contact.findUnique({ where: { ownerId_friendId: pair } })) return null;
        if ((await tx.friendRequest.deleteMany({ where: incoming })).count) {
          await tx.contact.createMany({
            data: [pair, { ownerId: target, friendId: id }],
            skipDuplicates: true,
          });
          kind = 'ACCEPT';
        } else {
          if (action === 'accept') throw new NotFoundException();
          if (
            !(await tx.friendRequest.createMany({ data: [outgoing], skipDuplicates: true })).count
          )
            return null;
          kind = 'REQUEST';
        }
      }
      await tx.notice.create({ data: { actorId: id, recipientId: target, kind } });
      return kind;
    });
    if (kind && other.telegramId) {
      const actor = await this.db.user.findUniqueOrThrow({ where: { id }, select: names });
      void this.telegram.notify(
        other.telegramId,
        `${messages[kind]} · ${name(actor)} (${actor.publicId})`,
      );
    }
    return { kind };
  }
  private lock(tx: Prisma.TransactionClient, a: string, b: string) {
    const [first, second] = [a, b].sort();
    return tx.$queryRaw`SELECT id FROM "User" WHERE id IN (${first}::uuid,${second}::uuid) ORDER BY id FOR UPDATE`;
  }
  async remove(ownerId: string, id: string) {
    return this.db.$transaction(async (tx) => {
      const row = await tx.contact.findFirst({ where: { id, ownerId } });
      if (!row) throw new NotFoundException();
      await this.lock(tx, ownerId, row.friendId);
      return tx.contact.deleteMany({
        where: {
          OR: [
            { ownerId, id },
            { ownerId: row.friendId, friendId: ownerId },
          ],
        },
      });
    });
  }
}
