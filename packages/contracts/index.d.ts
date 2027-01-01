export type Birthday = { day: number; month: number; year?: number };
export type PublicProfile = {
  name: string;
  bio: string;
  photoUrl: string | null;
  birthday: Omit<Birthday, 'year'> | null;
};
export type Profile = {
  publicId: string;
  id: string;
  name: string;
  bio: string;
  email: string | null;
  telegramId: string | null;
  username: string | null;
  photoUrl: string | null;
  telegramPhotoUrl: string | null;
  hasAvatar: boolean;
  birthday: Birthday | null;
  isPublic: boolean;
};
export type ProfileEdit = Pick<Profile, 'name' | 'bio' | 'birthday' | 'isPublic'> & {
  avatar?: string | null;
};

export type AuthMethod = 'email' | 'telegram';
export type EmailDelivery = { sent: boolean; preview: boolean };
export type NativeSession = { token: string; user: Profile };
export type VerifyRequest = { code: string; link: boolean; email?: string };

export type Visibility = 'PUBLIC' | 'LINK' | 'FRIENDS' | 'PRIVATE';
export type Person = { publicId: string; name: string; photoUrl: string | null; isPublic: boolean };
export type SocialAction = 'request' | 'accept' | 'cancel' | 'decline' | 'follow' | 'unfollow';
export type Notice = {
  id: string;
  kind: 'REQUEST' | 'ACCEPT' | 'FOLLOW';
  name: string;
  publicId: string;
  read: boolean;
  createdAt: string;
};

export type Contact = Person & { id: string };
export type Wish = { id: string; title: string; url: string | null; photo: string | null };
export type SharedList = {
  shareId: string;
  title: string;
  description: string;
  event: string | null;
  emoji: string;
  color: string;
  photo: string | null;
  visibility: Visibility;
  wishes: Wish[];
};
export type Wishlist = SharedList & { id: string; pinned: boolean; contactIds: string[] };
export type ListInput = Omit<Wishlist, 'id' | 'wishes' | 'shareId' | 'photo'> & {
  photo?: string | null;
};
export type WishInput = Pick<Wish, 'title' | 'url'> & { photo?: string | null; listIds: string[] };
export type Library = {
  lists: Wishlist[];
  contacts: Contact[];
  code: string;
  incoming: (SharedList & { from: string; authorId: string })[];
  requests: Person[];
  sent: Person[];
  following: Person[];
  followers: Person[];
  notices: Notice[];
};

export type FriendProfile = PublicProfile & {
  publicId: string;
  isPublic: boolean;
  lists: SharedList[];
};
