import type { Profile } from '@wishwish/contracts';
import { Camera } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar } from '../../../shared/components/Avatar';
import { Button } from '../../../shared/components/Button';

import { resize } from '../../../shared/lib/resize';

type Props = {
  user: Profile;
  value: string | null | undefined;
  onChange: (value: string | null) => void;
  onBusy: (busy: boolean) => void;
};

export function AvatarPicker({ user, value, onChange, onBusy }: Props) {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<'profile.large' | 'profile.invalid'>();
  const src = value === undefined ? user.photoUrl : (value ?? user.telegramPhotoUrl);
  async function select(file: File) {
    setError(undefined);
    onBusy(true);
    try {
      onChange(await resize(file));
    } catch {
      setError(file.size > 12 * 1024 * 1024 ? 'profile.large' : 'profile.invalid');
    } finally {
      onBusy(false);
    }
  }
  return (
    <div className="flex flex-col items-center text-center gap-1">
      <Avatar name={user.name} src={src} />
      <input
        hidden
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) void select(file);
        }}
      />
      <Button
        variant="link"
        size="sm"
        icon={<Camera size={17} />}
        onClick={() => input.current?.click()}
      >
        {t('profile.photo')}
      </Button>
      {(value || (value === undefined && user.hasAvatar)) && (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setError(undefined);
            onChange(null);
          }}
        >
          {t(user.telegramPhotoUrl ? 'profile.restore' : 'profile.remove')}
        </Button>
      )}
      {error && (
        <p className="text-cherry text-sm" role="alert">
          {t(error)}
        </p>
      )}
    </div>
  );
}
