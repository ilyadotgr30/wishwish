import type { Profile } from '@wishwish/contracts';
import { Gift, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar } from '../../../shared/components/Avatar';
import { Button } from '../../../shared/components/Button';
import { GiftSticker } from '../../../shared/components/GiftSticker';
export function WelcomePage({
  user,
  onOpen,
}: {
  user: Profile;
  onOpen: (page: 'lists' | 'profile') => void;
}) {
  const { t } = useTranslation();
  return (
    <>
      <GiftSticker />
      <div className="-mt-10 relative">
        <Avatar name={user.name} src={user.photoUrl} small />
      </div>
      <h1 className="title mt-5">{t('profile.hello', { name: user.name.split(' ')[0] })}</h1>
      <p className="intro mt-3 mb-6">{t('profile.welcome')}</p>
      <div className="grid gap-3.5">
        <Button icon={<Gift size={20} />} onClick={() => onOpen('lists')}>
          {t('lists.mine')}
        </Button>
        <Button
          variant="secondary"
          icon={<UserRound size={20} />}
          onClick={() => onOpen('profile')}
        >
          {t('profile.mine')}
        </Button>
      </div>
    </>
  );
}
