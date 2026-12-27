import type { AuthMethod, EmailDelivery, Profile } from '@wishwish/contracts';
import { useState } from 'react';
import { ApiError } from '../shared/api';
import { Button } from '../shared/ui/Button';
import { sendEmail, verify } from './api';
import { CodeForm } from './CodeForm';

const messages: Record<number, string> = {
  400: 'Проверь введённые данные.',
  401: 'Код неверный или устарел. Запроси новый код.',
  409: 'Этот способ входа уже связан с аккаунтом.',
  429: 'Слишком много попыток. Попробуй позже.',
};

type Props = {
  method: AuthMethod;
  link: boolean;
  onSuccess: (user: Profile) => void;
  onCancel: () => void;
  onExpired: () => void;
};

export function AuthFlow({ method, link, onSuccess, onCancel, onExpired }: Props) {
  const [email, setEmail] = useState('');
  const [delivery, setDelivery] = useState<EmailDelivery>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const enterCode = method === 'telegram' || !!delivery;

  async function submit(code?: string) {
    setBusy(true);
    setError('');
    try {
      if (code)
        onSuccess(await verify({ code, link, email: method === 'email' ? email : undefined }));
      else setDelivery(await sendEmail(email, link));
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0;
      if (status === 401 && !code) return onExpired();
      setError(messages[status] ?? 'Не удалось выполнить запрос. Попробуй ещё раз.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {enterCode ? (
        <CodeForm
          link={link}
          busy={busy}
          email={delivery ? email : undefined}
          preview={!!delivery?.preview}
          onSubmit={submit}
          onResend={() => {
            setDelivery(undefined);
            setError('');
          }}
        />
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <h1>{link ? 'Привязать email' : 'Вход по email'}</h1>
          <p>Отправим на почту одноразовый код.</p>
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              required
              disabled={busy}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <Button type="submit" disabled={busy}>
            Получить код
          </Button>
        </form>
      )}
      <Button variant="plain" disabled={busy} onClick={onCancel}>
        Отмена
      </Button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
