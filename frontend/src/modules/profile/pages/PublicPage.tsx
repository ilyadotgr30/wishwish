import type { PublicProfile } from '@wishwish/contracts';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { buttonStyle } from '../../../shared/components/Button';
import { Loader } from '../../../shared/components/Loader';
import { ApiError } from '../../../shared/lib/api';
import { telegram } from '../../../shared/lib/telegram';
import { PublicLists } from '../../wishlists/pages/SharedPage';
import { getPublicProfile } from '../api';
import { ProfileCard } from '../widgets/ProfileCard';

export function PublicPage({ id }: { id: string }) {
  const { t } = useTranslation();
  const [user, setUser] = useState<PublicProfile>();
  const [status, setStatus] = useState<'profile.unavailable' | 'profile.failed'>();
  useEffect(() => {
    telegram?.ready();
    getPublicProfile(id)
      .then(setUser)
      .catch((error) =>
        setStatus(
          error instanceof ApiError && [400, 404].includes(error.status)
            ? 'profile.unavailable'
            : 'profile.failed',
        ),
      );
  }, [id]);
  if (!user && !status) return <Loader />;
  return (
    <div className="grid gap-7">
      {user ? (
        <>
          <ProfileCard user={user} />
          <PublicLists id={id} />
        </>
      ) : (
        <p role="status">{t(status ?? 'profile.failed')}</p>
      )}
      <a className={buttonStyle({ variant: 'secondary' })} href="/">
        {t('common.open')}
      </a>
    </div>
  );
}
