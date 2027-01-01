import type { FriendProfile, SharedList } from '@wishwish/contracts';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../shared/components/Button';
import { Loader } from '../../../shared/components/Loader';
import { Sheet } from '../../../shared/components/Sheet';
import { ApiError } from '../../../shared/lib/api';
import { ProfileCard } from '../../profile/widgets/ProfileCard';
import { getFriend } from '../api';
import { Card } from '../widgets/Card';
import { Details } from '../widgets/Details';

export function FriendProfileSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const { t } = useTranslation();
  const [friend, setFriend] = useState<FriendProfile>();
  const [selected, select] = useState<SharedList>();
  const [error, setError] = useState<'profile.unavailable' | 'profile.failed'>();
  useEffect(() => {
    if (error) return;
    let active = true;
    getFriend(id)
      .then((profile) => {
        if (active) setFriend(profile);
      })
      .catch((e) => {
        if (active)
          setError(
            e instanceof ApiError && e.status === 404 ? 'profile.unavailable' : 'profile.failed',
          );
      });
    return () => {
      active = false;
    };
  }, [id, error]);
  if (selected && friend)
    return (
      <Sheet key="details" title={friend.name} onClose={() => select(undefined)}>
        <Button
          size="sm"
          variant="ghost"
          full={false}
          className="mb-3"
          icon={<ArrowLeft size={16} />}
          onClick={() => select(undefined)}
        >
          {t('common.back')}
        </Button>
        <Details list={selected} />
      </Sheet>
    );
  return (
    <Sheet title={t('social.friendProfile')} onClose={onClose}>
      {error ? (
        <div className="grid gap-3">
          <p role="alert">{t(error)}</p>
          <Button
            variant="paper"
            onClick={() => {
              setError(undefined);
            }}
          >
            {t('common.retry')}
          </Button>
        </div>
      ) : friend ? (
        <div className="grid gap-4 pt-3 text-left [overflow-wrap:anywhere]">
          <ProfileCard user={friend} />
          <p className="text-center text-sm text-muted">{friend.publicId}</p>
          {!friend.isPublic && (
            <p className="flex justify-center gap-2 items-center text-sm text-muted">
              <LockKeyhole size={15} />
              {t('profile.closed')}
            </p>
          )}
          <h2 className="font-bold text-lg">
            {t('lists.lists')} · {friend.lists.length}
          </h2>
          {!friend.lists.length && <p className="text-muted text-sm">{t('social.noLists')}</p>}
          {friend.lists.map((list) => (
            <Card key={list.shareId} list={list} onOpen={() => select(list)} />
          ))}
        </div>
      ) : (
        <Loader />
      )}
    </Sheet>
  );
}
