import type { AuthMethod, Profile } from '@wishwish/contracts';
import { Globe2, LockKeyhole, Mail, Pencil, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../shared/components/Button';
import { UserId } from '../../../shared/components/UserId';
import { ShareProfile } from '../features/ShareProfile';
import { StickerSettings } from '../features/StickerSettings';
import { ProfileCard } from '../widgets/ProfileCard';

type Props = {
  user: Profile;
  busy: boolean;
  onEdit: () => void;
  onLink: (method: AuthMethod) => void;
  onLogout?: () => void;
};
export function ProfilePage({ user, busy, onEdit, onLink, onLogout }: Props) {
  const { t } = useTranslation();
  return (
    <>
      <ProfileCard user={user} />
      <div className="mt-3">
        <UserId value={user.publicId} />
      </div>
      <p className="flex items-center justify-center gap-1.5 text-muted text-sm mt-4">
        {user.isPublic ? <Globe2 size={15} /> : <LockKeyhole size={15} />}
        {t(user.isPublic ? 'profile.open' : 'profile.closed')}
      </p>
      <div className="grid gap-3.5 mt-6">
        <Button icon={<Pencil size={18} />} disabled={busy} onClick={onEdit}>
          {t('profile.edit')}
        </Button>
        <StickerSettings />
        {user.isPublic && <ShareProfile id={user.id} />}
        <h2 className="font-bold mt-4 text-left">{t('auth.methods')}</h2>
        {user.telegramId ? (
          <p className="flex gap-2 items-center text-sm text-muted">
            <Send size={16} />
            Telegram · {user.username ? `@${user.username}` : user.telegramId}
          </p>
        ) : (
          <Button
            variant="paper"
            disabled={busy}
            icon={<Send size={17} />}
            onClick={() => onLink('telegram')}
          >
            {t('auth.linkTelegram')}
          </Button>
        )}
        {user.email ? (
          <p className="flex text-left gap-2 items-center text-sm text-muted">
            <Mail className="shrink-0" size={16} />
            {user.email}
          </p>
        ) : (
          <Button
            variant="paper"
            disabled={busy}
            icon={<Mail size={17} />}
            onClick={() => onLink('email')}
          >
            {t('auth.linkEmail')}
          </Button>
        )}
      </div>
      {onLogout && (
        <Button
          className="mt-6"
          variant="link"
          full={false}
          size="sm"
          loading={busy}
          onClick={onLogout}
        >
          {t('auth.logout')}
        </Button>
      )}
    </>
  );
}
