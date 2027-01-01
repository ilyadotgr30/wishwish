import { Camera, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../shared/components/Button';
import { resize } from '../../../shared/lib/resize';

export function Photo({
  src,
  onChange,
  onBusy,
}: {
  src?: string | null;
  onChange: (photo: string | null) => void;
  onBusy: (busy: boolean) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [failed, fail] = useState(false);
  const { t } = useTranslation();
  return (
    <div>
      <input
        hidden
        ref={ref}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          onBusy(true);
          fail(false);
          try {
            onChange(await resize(file));
          } catch {
            fail(true);
          } finally {
            onBusy(false);
          }
        }}
      />
      <div className="flex gap-2 items-center">
        {src && <img className="size-14 object-cover rounded-xl" src={src} alt="" />}
        <Button
          full={false}
          variant="paper"
          size="sm"
          onClick={() => ref.current?.click()}
          icon={<Camera size={17} />}
        >
          {t('lists.photo')}
        </Button>
        {src && (
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('common.clear')}
            onClick={() => onChange(null)}
          >
            <X />
          </Button>
        )}
      </div>
      {failed && <p role="alert">{t('profile.invalid')}</p>}
    </div>
  );
}
