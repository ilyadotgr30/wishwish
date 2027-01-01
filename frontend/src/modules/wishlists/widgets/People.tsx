import type { Library, Person, SocialAction } from '@wishwish/contracts';
import { Bell, ChevronDown, ChevronRight, UserPlus, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar } from '../../../shared/components/Avatar';
import { Button } from '../../../shared/components/Button';
import { FriendProfileSheet } from '../features/FriendProfileSheet';
import { Card } from './Card';

type Props = { data: Library; busy: boolean; act: (id: string, action: SocialAction) => void };
export function PersonCard({
  person,
  data,
  busy,
  act,
  remove,
  open,
}: {
  person: Person;
  remove?: (id: string) => void;
  open?: (list: Library['incoming'][number]) => void;
} & Props) {
  const { t } = useTranslation();
  const [expanded, toggle] = useState(false);
  const [viewing, view] = useState(false);
  const id = person.publicId;
  const matches = (p: Person) => p.publicId === id;
  const contact = data.contacts.find(matches);
  const sent = data.sent.some(matches);
  const received = data.requests.some(matches);
  const following = data.following.some(matches);
  const lists = data.incoming.filter((l) => l.authorId === id);
  const canOpen = !!open && (contact || following);
  const identity = (
    <>
      <span className="shrink-0">
        <Avatar name={person.name} src={contact ? contact.photoUrl : person.photoUrl} small />
      </span>
      <span className="min-w-0 flex-1">
        <strong>{person.name}</strong>
        <small className="block text-muted">{id}</small>
      </span>
    </>
  );
  const action = (a: SocialAction) => (
    <Button
      size="sm"
      disabled={busy}
      variant={a === 'request' || a === 'accept' ? 'primary' : 'secondary'}
      full={false}
      onClick={() => act(id, a)}
      icon={a === 'request' ? <UserPlus size={16} /> : undefined}
    >
      {t(`social.${a}`)}
    </Button>
  );
  return (
    <div className="grid gap-3 p-3 rounded-2xl bg-white border border-ink/10">
      <div className="flex items-center gap-2">
        {contact ? (
          <button
            type="button"
            className="flex items-center gap-2 min-w-0 flex-1 text-left rounded-xl hover:bg-milk"
            onClick={() => view(true)}
            aria-label={t('social.openProfile', { name: person.name })}
          >
            {identity}
            <ChevronRight size={19} className="shrink-0 text-muted" />
          </button>
        ) : (
          identity
        )}
        {viewing && contact && <FriendProfileSheet id={id} onClose={() => view(false)} />}
        {contact && remove && (
          <Button
            disabled={busy}
            size="icon"
            variant="ghost"
            aria-label={t('social.remove')}
            onClick={() => remove(contact.id)}
          >
            <X size={17} />
          </Button>
        )}
      </div>
      {id === data.code ? (
        <p>{t('lists.self')}</p>
      ) : (
        <>
          {sent && <p className="text-sm text-muted">{t('social.pending')}</p>}
          {contact && !remove && <p className="text-sm">{t('lists.already')}</p>}
          <div className="flex flex-wrap gap-2 empty:hidden">
            {!contact &&
              (received ? (
                <>
                  {action('accept')}
                  {action('decline')}
                </>
              ) : (
                action(sent ? 'cancel' : 'request')
              ))}
            {(person.isPublic || following) && action(following ? 'unfollow' : 'follow')}
          </div>
          {canOpen && (
            <button
              type="button"
              className="flex justify-between font-bold text-sm text-left py-1"
              aria-expanded={expanded}
              onClick={() => toggle(!expanded)}
            >
              {t('lists.lists')} · {lists.length}
              <ChevronDown size={18} className={expanded ? 'rotate-180' : ''} />
            </button>
          )}
          {expanded &&
            open &&
            (!lists.length ? (
              <p className="text-sm text-muted">{t('social.noLists')}</p>
            ) : (
              lists.map((l) => <Card key={l.shareId} list={l} onOpen={() => open(l)} />)
            ))}
        </>
      )}
    </div>
  );
}

export function People({
  data,
  busy,
  act,
  remove,
  open,
  read,
}: Props & {
  remove: (id: string) => void;
  open: (list: Library['incoming'][number]) => void;
  read: (ids: string[]) => void;
}) {
  const { t, i18n } = useTranslation();
  const [group, select] = useState<'contacts' | 'following' | 'followers' | 'sent'>('contacts');
  const ids = data.notices.filter((n) => !n.read).map((n) => n.id);
  const [expanded, toggle] = useState(false);
  const card = (person: Person) => (
    <PersonCard key={person.publicId} {...{ data, busy, act, person, remove, open }} />
  );
  return (
    <>
      <Button
        size="sm"
        variant="paper"
        icon={<Bell size={16} />}
        aria-expanded={expanded}
        onClick={() => {
          toggle(!expanded);
          if (!expanded && ids.length) read(ids);
        }}
      >
        {t('social.notifications')}
        {ids.length > 0 && (
          <span className="bg-cherry px-2 py-1 rounded-full text-white">{ids.length}</span>
        )}
      </Button>
      {expanded && (
        <div className="grid gap-2 max-h-60 overflow-y-auto">
          {!data.notices.length && <p className="text-muted text-sm">{t('social.quiet')}</p>}
          {data.notices.map((n) => (
            <div key={n.id} className="text-sm bg-white p-3 rounded-xl">
              <strong>{n.name}</strong> · {t(`social.${n.kind}`)}
              <small className="block text-muted">
                {n.publicId} ·{' '}
                {new Date(n.createdAt).toLocaleString(i18n.language, {
                  dateStyle: 'short',
                  timeStyle: 'short',
                })}
              </small>
            </div>
          ))}
        </div>
      )}
      {!!data.requests.length && (
        <>
          <h2 className="font-bold">{t('social.received')}</h2>
          {data.requests.map(card)}
        </>
      )}
      <div className="flex gap-2 flex-wrap">
        {(['contacts', 'following', 'followers', 'sent'] as const).map((key) => (
          <button
            type="button"
            key={key}
            className="border border-ink/15 bg-white aria-pressed:bg-ink aria-pressed:text-white rounded-full text-sm font-bold px-3 py-2"
            aria-pressed={group === key}
            onClick={() => select(key)}
          >
            {t(`social.${key}`)} · {data[key].length}
          </button>
        ))}
      </div>
      {data[group].map(card)}
    </>
  );
}
