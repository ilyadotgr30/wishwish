import type { Profile, ProfileEdit } from '@wishwish/contracts';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../shared/components/Button';
import { DatePicker } from '../../../shared/components/DatePicker';
import { Input } from '../../../shared/components/Input';
import { Switch } from '../../../shared/components/Switch';
import { AvatarPicker } from '../features/AvatarPicker';

type Props = {
  user: Profile;
  busy: boolean;
  onSave: (fields: ProfileEdit) => void;
  onCancel: () => void;
};
export function EditProfilePage({ user, busy, onSave, onCancel }: Props) {
  const { t } = useTranslation();
  const [avatar, setAvatar] = useState<string | null>();
  const [processing, setProcessing] = useState(false);
  const [isPublic, setPublic] = useState(user.isPublic);
  const [birthday, setBirthday] = useState(user.birthday);
  const [invalid, setInvalid] = useState(false);
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (busy || processing) return;
        const data = new FormData(event.currentTarget);
        const name = String(data.get('name')).trim();
        if (!name) return setInvalid(true);
        onSave({ name, bio: String(data.get('bio')), avatar, birthday, isPublic });
      }}
    >
      <h1 className="text-2xl font-extrabold tracking-tight mb-5">{t('profile.mine')}</h1>
      <fieldset disabled={busy || processing} className="grid gap-4 min-w-0">
        <AvatarPicker user={user} value={avatar} onChange={setAvatar} onBusy={setProcessing} />
        <Input
          name="name"
          required
          maxLength={60}
          autoComplete="name"
          label={t('profile.name')}
          defaultValue={user.name}
          error={invalid ? t('error.required') : undefined}
          onChange={() => setInvalid(false)}
        />
        <Input
          multiline
          name="bio"
          maxLength={300}
          rows={2}
          label={t('profile.bio')}
          placeholder={t('profile.bioHint')}
          defaultValue={user.bio}
        />
        <DatePicker
          value={birthday}
          onChange={setBirthday}
          label={t('date.birthday')}
          optionalYear
          maxDate={new Date()}
          hint={t('date.hint')}
        />
        <Switch
          checked={!isPublic}
          onChange={(isPrivate) => setPublic(!isPrivate)}
          label={t('profile.closed')}
          description={t('profile.privateHint')}
        />
        <Button type="submit" className="mt-2" loading={busy} icon={<Check size={19} />}>
          {t(busy ? 'common.saving' : 'common.save')}
        </Button>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          {t('common.cancel')}
        </Button>
      </fieldset>
    </form>
  );
}
