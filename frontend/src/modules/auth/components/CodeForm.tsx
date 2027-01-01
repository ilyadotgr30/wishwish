import { ArrowUpRight, KeyRound } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, buttonStyle } from '../../../shared/components/Button';
import { Input } from '../../../shared/components/Input';
import { botUrl } from '../../../shared/lib/telegram';

type Props = {
  link: boolean;
  busy: boolean;
  email?: string;
  preview: boolean;
  onSubmit: (code: string) => void;
  onResend: () => void;
};
export function CodeForm({ link, busy, email, preview, onSubmit, onResend }: Props) {
  const { t } = useTranslation();
  const [invalid, setInvalid] = useState(false);
  const action = link ? 'link' : 'login';
  const count = email ? 6 : 12;
  return (
    <form
      className="grid gap-5"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const code = String(new FormData(event.currentTarget).get('code')).trim();
        if (!/^\d+$/.test(code) || code.length !== count) return setInvalid(true);
        onSubmit(code);
      }}
    >
      <h1 className="title">{t(email ? 'auth.codeTitle' : 'auth.telegramTitle')}</h1>
      <p className="intro">
        {email
          ? t(preview ? 'auth.preview' : 'auth.sent', { email })
          : t('auth.telegramHint', { action })}
      </p>
      {!email && (
        <a
          className={buttonStyle({ variant: 'secondary' })}
          target="_blank"
          rel="noopener noreferrer"
          href={`${botUrl}?start=${action}`}
        >
          {t('auth.openBot')} <ArrowUpRight size={18} />
        </a>
      )}
      <Input
        label={t('auth.code')}
        icon={<KeyRound size={18} />}
        hint={t('auth.expiry')}
        name="code"
        required
        autoComplete="one-time-code"
        inputMode="numeric"
        error={invalid ? t('error.digits', { count }) : undefined}
        onChange={() => setInvalid(false)}
        placeholder={t('auth.placeholder', { count })}
      />
      <Button type="submit" loading={busy}>
        {t(link ? 'auth.confirm' : 'auth.login')}
      </Button>
      {email && (
        <Button variant="link" size="sm" disabled={busy} onClick={onResend}>
          {t('auth.resend')}
        </Button>
      )}
    </form>
  );
}
