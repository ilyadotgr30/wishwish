import type { Library, Person, SocialAction } from '@wishwish/contracts';
import { Search, Send } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, buttonStyle } from '../../../shared/components/Button';
import { Input } from '../../../shared/components/Input';
import { UserId } from '../../../shared/components/UserId';
import { ApiError } from '../../../shared/lib/api';
import { botUrl, invitedBy, mini, telegram } from '../../../shared/lib/telegram';
import { searchFriend } from '../api';
import { PersonCard } from '../widgets/People';

function Invitation({ id }: { id: string }) {
  const { t } = useTranslation();
  const url = `${botUrl}?start=invite_${id}`;
  const text = t('lists.invitation', { id });
  const href = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
  return (
    <a
      className={buttonStyle({ size: 'sm', variant: 'secondary' })}
      href={href}
      target="_blank"
      rel="noreferrer"
      onClick={(e) => {
        if (mini && telegram?.openTelegramLink) {
          e.preventDefault();
          telegram.openTelegramLink(href);
        }
      }}
    >
      <Send size={16} />
      {t('lists.invite')}
    </a>
  );
}

type Props = {
  data: Library;
  busy: boolean;
  act: (id: string, action: SocialAction) => void;
  expire: () => void;
};
export function FriendSearch({ data, busy, act, expire }: Props) {
  const { t } = useTranslation();
  const [query, change] = useState(invitedBy);
  const [pending, wait] = useState(false);
  const [person, set] = useState<Person | null>();
  const [error, fail] = useState<
    'error.request' | 'error.limit' | 'lists.invalid' | 'lists.ambiguous'
  >();
  async function search() {
    if (!query.trim() || pending) return;
    wait(true);
    fail(undefined);
    set(undefined);
    try {
      const result = await searchFriend(query.trim());
      if (result.ambiguous) fail('lists.ambiguous');
      else set(result.person);
    } catch (e) {
      const status = e instanceof ApiError ? e.status : 0;
      if (status === 401) expire();
      else
        fail(status === 429 ? 'error.limit' : status === 400 ? 'lists.invalid' : 'error.request');
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <section className="grid gap-2 rounded-2xl bg-white border border-ink/10 p-4">
        <h2 className="font-bold">{t('lists.myId')}</h2>
        <UserId value={data.code} />
        <p className="text-sm leading-5 text-muted">{t('lists.idHint')}</p>
      </section>
      <form
        className="grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          void search();
        }}
      >
        <Input
          label={t('lists.friendSearch')}
          icon={<Search size={18} />}
          placeholder="@username / WW-…"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          value={query}
          disabled={pending || busy}
          onChange={(e) => {
            change(e.target.value);
            set(undefined);
            fail(undefined);
          }}
          maxLength={64}
          error={error && t(error)}
        />
        <Button type="submit" size="sm" loading={pending} disabled={!query.trim() || busy}>
          {t('lists.find')}
        </Button>
      </form>
      {person && <PersonCard {...{ person, data, busy, act }} />}
      {person === null && (
        <p role="status" className="text-muted text-sm">
          {t('lists.notFound')}
        </p>
      )}
      <Invitation id={data.code} />
    </>
  );
}
