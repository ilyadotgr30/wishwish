import type { AuthMethod, EmailDelivery, Profile } from '@wishwish/contracts';
import { MailOpen, Send } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../shared/components/Button';
import { EmailInput } from '../../../shared/components/Input';
import { ApiError } from '../../../shared/lib/api';
import { sendEmail, verify } from '../api';
import { CodeForm } from '../components/CodeForm';

const messages = {
  400: 'error.fields',
  401: 'error.code',
  409: 'error.conflict',
  429: 'error.limit',
} as const;
type Props = {
  method: AuthMethod;
  link: boolean;
  onSuccess: (user: Profile) => void;
  onCancel: () => void;
  onExpired: () => void;
};

export function AuthFlow({ method, link, onSuccess, onCancel, onExpired }: Props) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [delivery, setDelivery] = useState<EmailDelivery>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<number>();
  const [invalid, setInvalid] = useState(false);
  const enterCode = method === 'telegram' || !!delivery;
  async function submit(code?: string) {
    setBusy(true);
    setError(undefined);
    try {
      if (code)
        onSuccess(await verify({ code, link, email: method === 'email' ? email : undefined }));
      else setDelivery(await sendEmail(email, link));
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0;
      if (status === 401 && !code) return onExpired();
      setError(status);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="grid place-items-center mx-auto mb-7 size-20 rounded-[25px] -rotate-6 bg-ice border-4 border-white shadow-md">
        {method === 'telegram' ? <Send size={34} /> : <MailOpen size={36} />}
      </div>
      <motion.div
        key={String(enterCode)}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {enterCode ? (
          <CodeForm
            link={link}
            busy={busy}
            email={delivery ? email : undefined}
            preview={!!delivery?.preview}
            onSubmit={submit}
            onResend={() => {
              setDelivery(undefined);
              setError(undefined);
            }}
          />
        ) : (
          <form
            className="grid gap-5"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (!event.currentTarget.checkValidity()) return setInvalid(true);
              void submit();
            }}
          >
            <h1 className="title">{t(link ? 'auth.linkEmail' : 'auth.emailTitle')}</h1>
            <p className="intro">{t('auth.emailHint')}</p>
            <EmailInput
              required
              value={email}
              label={t('auth.emailLabel')}
              disabled={busy}
              error={invalid ? t('error.email') : undefined}
              onChange={(event) => {
                setEmail(event.target.value);
                setInvalid(false);
              }}
            />
            <Button type="submit" loading={busy}>
              {t('auth.request')}
            </Button>
          </form>
        )}
      </motion.div>
      {error !== undefined && (
        <p role="alert" className="text-cherry mt-4">
          {t(messages[error as keyof typeof messages] ?? 'error.request')}
        </p>
      )}
      <Button variant="ghost" className="mt-2" disabled={busy} onClick={onCancel}>
        {t('common.cancel')}
      </Button>
    </>
  );
}
