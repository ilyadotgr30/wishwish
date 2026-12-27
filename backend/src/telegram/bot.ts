import { Bot, type Context } from 'grammy';
import type { CodesService } from '../auth/codes.service';
import { startTunnel } from './tunnel';

export async function launchBot(
  token: string,
  codes: CodesService,
  url?: string,
  tunnelPort?: number,
) {
  const bot = new Bot(token);
  const button = (address: string) => ({ text: 'Открыть wishwish', web_app: { url: address } });
  async function sendCode(ctx: Context, linking: boolean) {
    if (ctx.chat?.type !== 'private' || !ctx.from) return;
    const { id, first_name, last_name, username } = ctx.from;
    try {
      const code = await codes.telegram(
        {
          telegramId: String(id),
          telegramName: [first_name, last_name].filter(Boolean).join(' '),
          username: username ?? null,
        },
        linking,
      );
      const action = linking ? 'привязки Telegram к открытому профилю' : 'входа в wishwish';
      await ctx.reply(
        'Код для ' +
          action +
          ': <code>' +
          code +
          '</code>\nДействует 10 минут. Никому его не сообщай.',
        { parse_mode: 'HTML', protect_content: true },
      );
    } catch {
      await ctx.reply('Не удалось получить код. Попробуй через минуту.');
    }
  }
  bot.command('login', (ctx) => sendCode(ctx, false));
  bot.command('link', (ctx) => sendCode(ctx, true));
  bot.command('start', async (ctx) => {
    if (ctx.chat.type !== 'private') return;
    if (ctx.match === 'login' || ctx.match === 'link') return sendCode(ctx, ctx.match === 'link');
    if (!url) {
      if (tunnelPort) {
        await ctx.reply('Подключаем приложение. Через несколько секунд отправь /start ещё раз.');
        return;
      }
      await ctx.reply(
        'Бот wishwish работает. Приложение пока доступно только на компьютере разработчика.',
      );
      return;
    }
    await ctx.reply('Открой wishwish, чтобы увидеть свой профиль Telegram.', {
      reply_markup: { inline_keyboard: [[button(url)]] },
    });
  });
  bot.catch(() => console.error('Ошибка обработки сообщения Telegram'));
  if (url) {
    await bot.api.setChatMenuButton({ menu_button: { type: 'web_app', ...button(url) } });
  }
  void bot
    .start({
      onStart: ({ username }) => console.log(`Бот запущен: @${username}`),
    })
    .catch(() => {
      console.error('Бот остановлен. Проверь токен, сеть и другие запущенные копии.');
      process.exit(1);
    });
  const closeTunnel = tunnelPort
    ? startTunnel(tunnelPort, bot, (value) => {
        url = value;
      })
    : undefined;
  return { bot, closeTunnel };
}
