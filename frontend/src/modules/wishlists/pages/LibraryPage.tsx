import type { Library, SharedList, SocialAction, Wish, Wishlist } from '@wishwish/contracts';
import { Pencil, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../shared/components/Button';
import { Loader } from '../../../shared/components/Loader';
import { Sheet } from '../../../shared/components/Sheet';
import { ApiError } from '../../../shared/lib/api';
import { library, markRead, remove, saveList, saveWish, social, unread } from '../api';
import { ListEditor, WishEditor } from '../features/Editors';
import { FriendSearch } from '../features/FriendSearch';
import { Card } from '../widgets/Card';
import { Collection } from '../widgets/Collection';
import { Copy, Details } from '../widgets/Details';
import { People } from '../widgets/People';

type Panel =
  | { type: 'list'; list?: Wishlist }
  | { type: 'wish'; wish?: Wish }
  | { type: 'incoming'; list: SharedList & { from: string } }
  | { type: 'delete'; kind: 'lists' | 'wishes' | 'contacts'; id: string };
type Props = {
  userId: string;
  friends: boolean;
  quick: boolean;
  newList: boolean;
  close: () => void;
  expire: () => void;
};
export function LibraryPage({ userId, friends, quick, newList, close, expire }: Props) {
  const { t } = useTranslation();
  const [data, setData] = useState<Library>();
  const [active, setActive] = useState<string>();
  const [panel, set] = useState<Panel | undefined>(newList ? { type: 'list' } : undefined);
  const [error, fail] = useState<'error.request' | 'error.fields' | 'lists.badCode'>();
  const [busy, wait] = useState(false);

  const unreadCount = data?.notices.filter((n) => !n.read).length;
  useEffect(() => {
    if (!friends || busy || panel || unreadCount === undefined) return;
    let active = true;
    const update = () => {
      if (!document.hidden)
        void library()
          .then((next) => {
            if (active) setData(next);
          })
          .catch(() => {});
    };
    window.addEventListener('focus', update);
    const timer = setInterval(() => {
      if (!document.hidden)
        void unread()
          .then((count) => {
            if (active && Math.min(50, count) !== unreadCount) update();
          })
          .catch(() => {});
    }, 15000);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('focus', update);
    };
  }, [friends, busy, panel, unreadCount]);
  const current = data?.lists.find((l) => l.id === active);
  useEffect(() => {
    let alive = true;
    library()
      .then((d) => {
        if (alive) setData(d);
      })
      .catch((e) => {
        if (!alive) return;
        if (e instanceof ApiError && e.status === 401) expire();
        else fail('error.request');
      });
    return () => {
      alive = false;
    };
  }, [expire]);
  function show(next?: Panel) {
    if (busy) return;
    close();
    fail(undefined);
    set(next);
  }
  async function mutate(task: () => Promise<unknown>, after?: () => void) {
    if (busy) return;
    wait(true);
    fail(undefined);
    try {
      await task();
      set(undefined);
      close();
      after?.();
      setData(await library());
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) expire();
      else
        fail(
          e instanceof ApiError && [400, 404].includes(e.status)
            ? friends && !panel
              ? 'lists.badCode'
              : 'error.fields'
            : 'error.request',
        );
    } finally {
      wait(false);
    }
  }
  const alert = error && (
    <p role="alert" className="text-sm text-cherry mt-3">
      {t(error)}
    </p>
  );
  if (!data)
    return error ? (
      <>
        {alert}
        <Button onClick={() => location.reload()}>{t('common.retry')}</Button>
      </>
    ) : (
      <Loader />
    );
  const act = (id: string, action: SocialAction) => mutate(() => social(id, action));
  const create = () => show({ type: 'list' });
  const add = () => show({ type: 'wish' });
  const cancel = () => show();
  const editor = { data, busy };
  function content(d: Library) {
    if (panel?.type === 'delete') {
      const { kind, id } = panel;
      return (
        <Sheet title={t('lists.confirm')} onClose={cancel}>
          <div className="grid gap-4">
            <p>{t(`lists.delete_${kind}`)}</p>
            <Button
              loading={busy}
              onClick={() =>
                mutate(
                  () => remove(kind, id),
                  () => {
                    if (kind === 'lists') setActive(undefined);
                  },
                )
              }
            >
              {t('lists.delete')}
            </Button>
            <Button variant="ghost" onClick={cancel}>
              {t('common.cancel')}
            </Button>
            {alert}
          </div>
        </Sheet>
      );
    }
    if (panel?.type === 'list') {
      const { list } = panel;
      return (
        <Sheet title={t(list ? 'lists.edit' : 'lists.newTitle')} onClose={cancel}>
          <ListEditor
            {...editor}
            list={list}
            onSave={(fields) =>
              mutate(
                () => saveList(fields, list?.id),
                () => {
                  if (!list) setActive(undefined);
                },
              )
            }
            onDelete={() => list && show({ type: 'delete', kind: 'lists', id: list.id })}
          />
          {alert}
        </Sheet>
      );
    }
    if (panel?.type === 'wish') {
      const { wish } = panel;
      return (
        <Sheet title={t(wish ? 'lists.editWish' : 'lists.addWish')} onClose={cancel}>
          <WishEditor
            {...editor}
            active={active}
            wish={wish}
            onSave={(fields) => mutate(() => saveWish(fields, wish?.id))}
            onDelete={() => wish && show({ type: 'delete', kind: 'wishes', id: wish.id })}
          />
          {alert}
        </Sheet>
      );
    }
    if (panel?.type === 'incoming')
      return (
        <Sheet title={panel.list.from} onClose={cancel}>
          <Details list={panel.list} />
        </Sheet>
      );
    if (quick)
      return (
        <Sheet title={t('lists.create')} onClose={cancel}>
          <div className="grid gap-3">
            <Button onClick={create}>{t('lists.new')}</Button>
            {!!d.lists.length && (
              <Button variant="paper" onClick={add}>
                {t('lists.addWish')}
              </Button>
            )}
          </div>
        </Sheet>
      );
    return null;
  }
  return (
    <div className="text-left">
      {friends ? (
        <div className="grid gap-4">
          <h1 className="title">{t('lists.friends')}</h1>
          <People
            data={data}
            busy={busy}
            act={act}
            remove={(id) => show({ type: 'delete', kind: 'contacts', id })}
            open={(list) => show({ type: 'incoming', list })}
            read={(ids) => mutate(() => markRead(ids))}
          />
          <FriendSearch data={data} busy={busy} expire={expire} act={act} />
          <h2 className="font-bold mt-4">{t('lists.incoming')}</h2>
          {!data.incoming.length && <p className="text-muted text-sm">{t('lists.none')}</p>}
          {data.incoming.map((l) => (
            <Card
              key={l.shareId}
              list={l}
              from={l.from}
              onOpen={() => show({ type: 'incoming', list: l })}
            />
          ))}
        </div>
      ) : current ? (
        <div className="grid gap-5">
          <div className="flex justify-between">
            <Button variant="ghost" size="sm" full={false} onClick={() => setActive(undefined)}>
              ← {t('lists.mine')}
            </Button>
            <Button
              size="icon"
              variant="paper"
              aria-label={t('lists.edit')}
              onClick={() => show({ type: 'list', list: current })}
            >
              <Pencil size={18} />
            </Button>
          </div>
          <Details list={current} onEdit={(wish) => show({ type: 'wish', wish })}>
            {['LINK', 'PUBLIC'].includes(current.visibility) && (
              <Copy
                value={`${location.origin}/?list=${current.shareId}`}
                label={t('lists.share')}
              />
            )}
            <Button icon={<Plus size={19} />} onClick={add}>
              {t('lists.addWish')}
            </Button>
          </Details>
        </div>
      ) : (
        <Collection
          key={data.lists.length}
          lists={data.lists}
          userId={userId}
          open={setActive}
          create={create}
        />
      )}
      {!panel && alert}
      {content(data)}
    </div>
  );
}
