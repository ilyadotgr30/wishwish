import type { AuthMethod, Profile } from '@wishwish/contracts';
import { Avatar } from '../shared/ui/Avatar';
import { Button } from '../shared/ui/Button';

type Props = {
  user: Profile;
  busy: boolean;
  onEdit: () => void;
  onLink: (method: AuthMethod) => void;
  onBack: () => void;
  onLogout?: () => void;
};

export function ProfileView({ user, busy, onEdit, onLink, onBack, onLogout }: Props) {
  return (
    <>
      <Avatar name={user.name} src={user.photoUrl} />
      <h1>{user.name}</h1>
      {user.bio && <p className="bio">{user.bio}</p>}
      <Button disabled={busy} onClick={onEdit}>
        Редактировать профиль
      </Button>
      <h2>Способы входа</h2>
      {user.telegramId ? (
        <p>Telegram · {user.username ? `@${user.username}` : user.telegramId}</p>
      ) : (
        <Button variant="secondary" disabled={busy} onClick={() => onLink('telegram')}>
          Привязать Telegram
        </Button>
      )}
      {user.email ? (
        <p>{user.email}</p>
      ) : (
        <Button variant="secondary" disabled={busy} onClick={() => onLink('email')}>
          Привязать email
        </Button>
      )}
      <Button variant="plain" disabled={busy} onClick={onBack}>
        Назад
      </Button>
      {onLogout && (
        <Button variant="plain" disabled={busy} onClick={onLogout}>
          Выйти
        </Button>
      )}
    </>
  );
}
