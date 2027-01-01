import { randomUUID } from 'node:crypto';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { User, Wish, Wishlist } from '@prisma/client';
import type { FriendProfile, Library, ListInput, SharedList, WishInput } from '@wishwish/contracts';
import { PrismaService } from '../database/prisma.service';
import { SocialService } from '../social/social.service';
import { StorageService } from '../storage/storage.service';

const items = { wishes: { orderBy: { createdAt: 'desc' as const } } };
const name = (user: Pick<User, 'displayName' | 'telegramName'>) =>
  user.displayName || user.telegramName || 'wishwish';
const names = { publicId: true, displayName: true, telegramName: true };
function requireRow<T>(row: T | null) {
  if (!row) throw new NotFoundException();
  return row;
}
@Injectable()
export class WishlistsService {
  constructor(
    private db: PrismaService,
    private storage: StorageService,
    private social: SocialService,
  ) {}
  private async shared(list: Wishlist & { wishes: Wish[] }): Promise<SharedList> {
    const { title, description, event, emoji, color, visibility, shareId } = list;
    return {
      title,
      description,
      event,
      emoji,
      color,
      visibility,
      shareId,
      photo: await this.storage.read(list.objectKey),
      wishes: await Promise.all(
        list.wishes.map(async ({ id, title, url, objectKey }) => ({
          id,
          title,
          url,
          photo: await this.storage.read(objectKey),
        })),
      ),
    };
  }
  async library(ownerId: string): Promise<Library> {
    const [lists, incoming, user] = await this.db.$transaction([
      this.db.wishlist.findMany({
        where: { ownerId },
        orderBy: [{ pinned: 'desc' }, { createdAt: 'desc' }],
        include: { ...items, contacts: { select: { id: true } } },
      }),
      this.db.wishlist.findMany({
        where: {
          OR: [
            { visibility: 'FRIENDS', contacts: { some: { friendId: ownerId } } },
            {
              visibility: 'PUBLIC',
              owner: {
                OR: [
                  { contacts: { some: { friendId: ownerId } } },
                  { isPublic: true, followers: { some: { followerId: ownerId } } },
                ],
              },
            },
          ],
        },
        include: { ...items, owner: { select: names } },
        orderBy: { createdAt: 'desc' },
      }),
      this.db.user.findUniqueOrThrow({ where: { id: ownerId }, select: { publicId: true } }),
    ]);
    return {
      code: user.publicId,
      ...(await this.social.network(ownerId)),
      lists: await Promise.all(
        lists.map(async (l) => ({
          ...(await this.shared(l)),
          id: l.id,
          pinned: l.pinned,
          contactIds: l.contacts.map((c) => c.id),
        })),
      ),
      incoming: await Promise.all(
        incoming.map(async (l) => ({
          ...(await this.shared(l)),
          from: name(l.owner),
          authorId: l.owner.publicId,
        })),
      ),
    };
  }
  async friendProfile(viewerId: string, publicId: string): Promise<FriendProfile> {
    const friend = requireRow(
      await this.db.user.findFirst({
        where: { publicId, contacts: { some: { friendId: viewerId } } },
        select: {
          ...names,
          objectKey: true,
          photoUrl: true,
          isPublic: true,
          bio: true,
          birthDay: true,
          birthMonth: true,
          lists: {
            where: {
              OR: [
                { visibility: 'PUBLIC' },
                { visibility: 'FRIENDS', contacts: { some: { friendId: viewerId } } },
              ],
            },
            include: items,
            orderBy: [{ pinned: 'desc' }, { createdAt: 'desc' }],
          },
        },
      }),
    );
    return {
      publicId: friend.publicId,
      name: name(friend),
      photoUrl: (await this.storage.read(friend.objectKey)) ?? friend.photoUrl,
      isPublic: friend.isPublic,
      bio: friend.isPublic ? friend.bio : '',
      birthday:
        friend.isPublic && friend.birthDay && friend.birthMonth
          ? { day: friend.birthDay, month: friend.birthMonth }
          : null,
      lists: await Promise.all(friend.lists.map((list) => this.shared(list))),
    };
  }
  async publicLists(ownerId: string) {
    const lists = await this.db.wishlist.findMany({
      where: { ownerId, owner: { isPublic: true }, visibility: 'PUBLIC' },
      include: items,
      orderBy: { createdAt: 'desc' },
    });
    return Promise.all(lists.map((l) => this.shared(l)));
  }
  async open(shareId: string) {
    return this.shared(
      requireRow(
        await this.db.wishlist.findFirst({
          where: { shareId, visibility: { in: ['PUBLIC', 'LINK'] } },
          include: items,
        }),
      ),
    );
  }
  async save(ownerId: string, input: ListInput, id?: string) {
    const { contactIds, photo, ...fields } = input;
    const data = { ...fields, objectKey: await this.storage.store(photo) };
    return this.db.$transaction(async (tx) => {
      const contacts = await tx.contact.findMany({
        where: { ownerId, id: { in: contactIds } },
        select: { id: true },
      });
      if (contacts.length !== contactIds.length) throw new BadRequestException();
      const select = { id: true };
      if (!id)
        return tx.wishlist.create({
          data: { ...data, ownerId, contacts: { connect: contacts } },
          select,
        });
      const current = requireRow(
        await tx.wishlist.findFirst({ where: { ownerId, id }, select: { visibility: true } }),
      );
      return tx.wishlist.update({
        where: { ownerId, id },
        data: {
          ...data,
          contacts: { set: contacts },
          shareId: current.visibility === fields.visibility ? undefined : randomUUID(),
        },
        select,
      });
    });
  }
  async remove(ownerId: string, id: string) {
    return this.db.$transaction(async (tx) => {
      const result = await tx.wishlist.deleteMany({ where: { ownerId, id } });
      if (result.count) await tx.wish.deleteMany({ where: { ownerId, lists: { none: {} } } });
      return result;
    });
  }
  async saveWish(ownerId: string, { photo, listIds, ...fields }: WishInput, id?: string) {
    const data = { ...fields, objectKey: await this.storage.store(photo) };
    return this.db.$transaction(async (tx) => {
      const lists = await tx.wishlist.findMany({
        where: { ownerId, id: { in: listIds } },
        select: { id: true },
      });
      if (lists.length !== listIds.length) throw new BadRequestException();
      const select = { id: true };
      if (!id)
        return tx.wish.create({ data: { ownerId, ...data, lists: { connect: lists } }, select });
      requireRow(await tx.wish.findFirst({ where: { id, ownerId }, select }));
      return tx.wish.update({
        where: { id, ownerId },
        data: { ...data, lists: { set: lists } },
        select,
      });
    });
  }
  removeWish(ownerId: string, id: string) {
    return this.db.wish.deleteMany({ where: { ownerId, id } });
  }
}
