declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        initDataUnsafe?: { user?: { language_code?: string } };
        initData: string;
        openTelegramLink?(url: string): void;
        ready(): void;
        expand(): void;
      };
    };
  }
}

export const telegram = window.Telegram?.WebApp;
export const mini = Boolean(telegram?.initData);

export const botUrl = 'https://t.me/wishwishonly_bot';
const friend = new URLSearchParams(location.search).get('friend');
export const invitedBy = friend && /^WW-[A-F0-9]{12}$/.test(friend) ? friend : '';
