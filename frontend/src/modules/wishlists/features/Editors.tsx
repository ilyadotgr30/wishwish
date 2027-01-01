import type {
  Library,
  ListInput,
  Visibility,
  Wish,
  WishInput,
  Wishlist,
} from '@wishwish/contracts';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../shared/components/Button';
import { DatePicker } from '../../../shared/components/DatePicker';
import { Dropdown } from '../../../shared/components/Dropdown';
import { Input } from '../../../shared/components/Input';
import { Sticker, stickers } from '../../../shared/components/Sticker';
import { Switch } from '../../../shared/components/Switch';
import type { CalendarDate } from '../../../shared/lib/date';
import { visibility } from '../widgets/Card';
import { Photo } from './Photo';

const colors = ['#d5e5ff', '#fff0ad', '#ffd9df', '#c4eddc', '#e5dcff', '#ffd6b6'];
function toDate(event?: string | null) {
  if (!event) return null;
  const year = Number(event.slice(0, 4)),
    month = Number(event.slice(5, 7)),
    day = Number(event.slice(8));
  return { year, month, day };
}
function iso(date: CalendarDate | null) {
  if (!date?.year) return null;
  return [date.year, date.month, date.day].map((n) => String(n).padStart(2, '0')).join('-');
}
function Choices({
  items,
  ids,
  change,
}: {
  items: { id: string; name: string }[];
  ids: string[];
  change: (ids: string[]) => void;
}) {
  return (
    <div className="grid gap-1">
      {items.map(({ id, name }) => (
        <label key={id} className="flex items-center gap-3 text-sm py-2 font-semibold">
          <input
            type="checkbox"
            className="size-5 shrink-0 accent-ink"
            checked={ids.includes(id)}
            onChange={(e) => change(e.target.checked ? [...ids, id] : ids.filter((i) => i !== id))}
          />
          {name}
        </label>
      ))}
    </div>
  );
}

type Props = { data: Library; busy: boolean; onDelete: () => void };
export function ListEditor({
  data,
  list,
  busy,
  onSave,
  onDelete,
}: { list?: Wishlist; onSave: (fields: ListInput) => void } & Props) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<Visibility>(list?.visibility ?? 'PRIVATE');
  const [contacts, setContacts] = useState(list?.contactIds ?? []);
  const [date, setDate] = useState<CalendarDate | null>(toDate(list?.event));
  const [photo, setPhoto] = useState<string | null>();
  const [reading, setReading] = useState(false);
  const [emoji, setEmoji] = useState(list?.emoji ?? '🎁');
  const [color, setColor] = useState(list?.color ?? '#d5e5ff');
  const [pinned, pin] = useState(!!list?.pinned);
  const src = photo === undefined ? list?.photo : photo;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (reading || busy) return;
        const fields = new FormData(e.currentTarget);
        onSave({
          title: String(fields.get('title')).trim(),
          description: String(fields.get('description')),
          event: iso(date),
          emoji,
          color,
          pinned,
          photo,
          visibility: mode,
          contactIds: mode === 'FRIENDS' ? contacts : [],
        });
      }}
    >
      <fieldset disabled={busy || reading} className="grid gap-4 min-w-0">
        <Input
          label={t('lists.title')}
          placeholder={t('lists.example')}
          required
          pattern=".*\S.*"
          maxLength={80}
          name="title"
          defaultValue={list?.title}
        />
        <div className="grid gap-3">
          <strong className="text-sm">{t('lists.cover')}</strong>
          {!src && (
            <div className="flex gap-3 items-center">
              <span
                className="size-16 shrink-0 grid place-items-center text-4xl rounded-2xl -rotate-6"
                style={{ backgroundColor: color }}
              >
                <Sticker value={emoji} />
              </span>
              <div className="grid grid-cols-6 flex-1 gap-y-1">
                {stickers.map((i) => (
                  <button
                    type="button"
                    className="text-lg rounded-lg py-1 aria-pressed:bg-white aria-pressed:ring-1"
                    key={i}
                    aria-label={i}
                    aria-pressed={i === emoji}
                    onClick={() => setEmoji(i)}
                  >
                    <Sticker value={i} />
                  </button>
                ))}
              </div>
            </div>
          )}
          {!src && (
            <div className="flex justify-between">
              {colors.map((c, i) => (
                <button
                  type="button"
                  aria-label={t('lists.color', { number: i + 1 })}
                  aria-pressed={color === c}
                  key={c}
                  className="rounded-full size-9 grid place-items-center aria-pressed:ring-2 ring-ink ring-offset-2"
                  style={{ backgroundColor: c }}
                  onClick={() => setColor(c)}
                >
                  {color === c && <Check size={17} />}
                </button>
              ))}
            </div>
          )}
          <Photo src={src} onChange={setPhoto} onBusy={setReading} />
        </div>
        <Input
          multiline
          name="description"
          rows={2}
          maxLength={500}
          defaultValue={list?.description}
          label={t('lists.description')}
        />
        <DatePicker label={t('lists.event')} value={date} onChange={setDate} />
        <div className="grid gap-2">
          <strong className="text-sm">{t('lists.access')}</strong>
          <Dropdown
            label={t('lists.access')}
            value={mode}
            options={visibility.map((value) => ({ value, label: t(`lists.${value}`) }))}
            onChange={(v) => setMode(v as Visibility)}
          />
          <p className="text-muted text-sm">{t(`lists.hint${mode}`)}</p>
          {mode === 'FRIENDS' &&
            (data.contacts.length ? (
              <Choices items={data.contacts} ids={contacts} change={setContacts} />
            ) : (
              <p className="text-sm font-bold">{t('lists.noFriends')}</p>
            ))}
        </div>
        <Switch
          checked={pinned}
          onChange={pin}
          label={t('lists.pin')}
          description={t('lists.pinHint')}
        />
        <Button type="submit" loading={busy}>
          {t(list ? 'common.save' : 'lists.new')}
        </Button>
        {list && (
          <Button variant="link" onClick={onDelete}>
            {t('lists.deleteList')}
          </Button>
        )}
      </fieldset>
    </form>
  );
}

export function WishEditor({
  data,
  wish,
  active,
  busy,
  onSave,
  onDelete,
}: { wish?: Wish; active?: string; onSave: (fields: WishInput) => void } & Props) {
  const { t } = useTranslation();
  const [photo, setPhoto] = useState<string | null>();
  const [reading, setReading] = useState(false);
  const [ids, setIds] = useState(() =>
    wish
      ? data.lists.filter((l) => l.wishes.some((w) => w.id === wish.id)).map((l) => l.id)
      : active
        ? [active]
        : [],
  );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!ids.length || busy || reading) return;
        const fields = new FormData(e.currentTarget);
        onSave({
          title: String(fields.get('title')).trim(),
          url: String(fields.get('url')).trim() || null,
          photo,
          listIds: ids,
        });
      }}
    >
      <fieldset disabled={busy || reading} className="grid gap-4 min-w-0">
        <Input
          required
          pattern=".*\S.*"
          label={t('lists.title')}
          maxLength={100}
          name="title"
          defaultValue={wish?.title}
        />
        <Input
          type="url"
          pattern="https?://.+"
          label={t('lists.url')}
          placeholder="https://"
          maxLength={2048}
          name="url"
          defaultValue={wish?.url ?? ''}
        />
        <Photo
          src={photo === undefined ? wish?.photo : photo}
          onChange={setPhoto}
          onBusy={setReading}
        />
        <div>
          <strong>{t('lists.where')}</strong>
          <Choices
            items={data.lists.map((l) => ({
              id: l.id,
              name: `${l.title} · ${t(`lists.${l.visibility}`)}`,
            }))}
            ids={ids}
            change={setIds}
          />
        </div>
        <Button type="submit" disabled={!ids.length} loading={busy}>
          {t(wish ? 'common.save' : 'lists.addWish')}
        </Button>
        {wish && (
          <Button variant="link" onClick={onDelete}>
            {t('lists.deleteWish')}
          </Button>
        )}
      </fieldset>
    </form>
  );
}
