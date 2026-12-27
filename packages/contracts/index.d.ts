export type Profile = {
  id: string;
  name: string;
  bio: string;
  email: string | null;
  telegramId: string | null;
  username: string | null;
  photoUrl: string | null;
};
export type ProfileEdit = Pick<Profile, 'name' | 'bio'>;

export type AuthMethod = 'email' | 'telegram';
export type EmailDelivery = { sent: boolean; preview: boolean };
export type NativeSession = { token: string; user: Profile };
export type VerifyRequest = { code: string; link: boolean; email?: string };
