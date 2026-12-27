export type TelegramIdentity = {
  telegramId: string;
  telegramName: string;
  username: string | null;
  photoUrl?: string | null;
};
export type Identity = TelegramIdentity | { email: string };
