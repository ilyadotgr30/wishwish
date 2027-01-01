import type { AuthMethod } from '@wishwish/contracts';
import { Mail, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../shared/components/Button';
import { GiftSticker } from '../../../shared/components/GiftSticker';

export function LoginPage({ onChoose }: { onChoose: (method: AuthMethod) => void }) {
  const { t } = useTranslation();
  return (
    <>
      <GiftSticker />
      <h1 className="title">
        {t('auth.title')}
        <span className="-rotate-3 block text-cherry font-hand text-[1.24em] font-bold tracking-tight">
          {t('auth.accent')}
        </span>
      </h1>
      <p className="intro my-6">{t('auth.intro')}</p>
      <div className="grid gap-3.5">
        <Button icon={<Send size={20} />} onClick={() => onChoose('telegram')}>
          {t('auth.telegram')}
        </Button>
        <Button variant="paper" icon={<Mail size={20} />} onClick={() => onChoose('email')}>
          {t('auth.email')}
        </Button>
      </div>
      <p className="text-[13px] text-muted mt-5">{t('auth.newUser')}</p>
    </>
  );
}
