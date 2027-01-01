import { resolve } from 'node:path';
import { type Bot, type Context, GrammyError, InputFile } from 'grammy';

const ideas = [
  'Билет на концерт. Кого тебе давно хочется услышать вживую?',
  'Вечер за гончарным кругом. Что ты слепишь первым — кружку или кривоватую вазу?',
  'Поездку на один день. В какой соседний город ты всё собираешься заглянуть?',
  'Плёночный фотоаппарат. На что потратишь первые 36 кадров?',
  'Набор для домашней пиццы. Кого позовёшь на первую дегустацию?',
  'Книгу с запиской от друга на первой странице. Какую ты хочешь прочитать?',
  'Урок танцев. Под какую песню ноги сами пускаются в пляс?',
  'Целое утро вдвоём. Где вы давно хотели позавтракать?',
];

const intro = 'wishwish — мини-приложение для вишлистов прямо в Telegram.';
const welcome = [
  intro,
  '🎁 Собери свой список желаний. Добавляй фото и ссылки на подарки, а когда спросят «Что тебе подарить?», просто отправь ссылку на вишлист.',
  '💌 Ищешь подарок для друга? Найди его по нику в Telegram или ID wishwish и посмотри, о чём он мечтает.',
].join('\n\n');
const invitation =
  'Тебя пригласили в wishwish 💌\n\nВ этом мини-приложении можно делиться списками желаний и выбирать подарки для друзей.\n\nОткрой приложение и нажми «Найти друга». ID уже в строке поиска.';
const banner = resolve(__dirname, '../../assets/start.jpg');

export function startMessage(url: string, hasLists: boolean, friend?: string, index?: number) {
  const app = new URL(url);
  app.searchParams.set('tab', friend ? 'friends' : 'lists');
  if (friend) app.searchParams.set('friend', friend);
  else if (!hasLists) app.searchParams.set('action', 'new-list');
  const text = friend
    ? 'Открыть приглашение'
    : hasLists
      ? 'Открыть мои вишлисты'
      : 'Открыть wishwish';
  const idea = index === undefined ? undefined : ideas[index];
  const prompt = hasLists
    ? 'Открой свои вишлисты, чтобы добавить новое желание или поделиться списком.'
    : 'Открой wishwish и создай свой первый вишлист ↓';
  const caption = friend ? invitation : idea ? `Вот бы мне…\n\n${idea}` : `${welcome}\n\n${prompt}`;
  // Previously sent messages still have the idea button.
  const legacy =
    idea && index !== undefined
      ? [[{ text: 'Ещё идею ✨', callback_data: `wish-idea:${(index + 1) % ideas.length}` }]]
      : [];
  const reply_markup = {
    inline_keyboard: [[{ text, style: 'primary' as const, web_app: { url: app.href } }], ...legacy],
  };
  return { caption, reply_markup };
}

export function registerIdeas(
  bot: Bot,
  appUrl: () => string | undefined,
  hasLists: (id: string) => Promise<boolean>,
) {
  bot.callbackQuery(/^wish-idea:(\d+)$/, async (ctx) => {
    await ctx.answerCallbackQuery();
    const url = appUrl();
    const index = Number(ctx.match[1]);
    if (!url || !ideas[index] || ctx.chat?.type !== 'private') return;
    const { caption, reply_markup } = startMessage(
      url,
      await hasLists(String(ctx.from.id)),
      undefined,
      index,
    );
    try {
      if (ctx.callbackQuery.message?.photo) await ctx.editMessageCaption({ caption, reply_markup });
      else await ctx.editMessageText(caption, { reply_markup });
    } catch (error) {
      if (!(error instanceof GrammyError && error.description.includes('message is not modified')))
        throw error;
    }
  });
}

export async function sendStart(ctx: Context, url: string, hasLists: boolean, friend?: string) {
  const { caption, reply_markup } = startMessage(url, hasLists, friend);
  try {
    await ctx.replyWithPhoto(new InputFile(banner), { caption, reply_markup });
  } catch {
    await ctx.reply(caption, { reply_markup });
  }
}
