declare global {
  interface Window {
    Telegram?: { WebApp?: { initData: string; ready(): void; expand(): void } };
  }
}

export const telegram = window.Telegram?.WebApp;
export const mini = Boolean(telegram?.initData);
