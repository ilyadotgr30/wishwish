import type { Profile, ProfileEdit } from '@wishwish/contracts';
import { Button } from '../shared/ui/Button';

type Props = {
  user: Profile;
  busy: boolean;
  onSave: (fields: ProfileEdit) => void;
  onCancel: () => void;
};

export function ProfileForm({ user, busy, onSave, onCancel }: Props) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        onSave({ name: String(fields.get('name')), bio: String(fields.get('bio')) });
      }}
    >
      <h1>Мой профиль</h1>
      <label>
        Имя
        <input name="name" required maxLength={60} defaultValue={user.name} />
      </label>
      <label>
        О себе
        <textarea name="bio" maxLength={300} rows={4} defaultValue={user.bio} />
      </label>
      <Button type="submit" disabled={busy}>
        Сохранить
      </Button>
      <Button variant="plain" disabled={busy} onClick={onCancel}>
        Отмена
      </Button>
    </form>
  );
}
