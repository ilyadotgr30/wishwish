import { Button } from '../shared/ui/Button';

type Props = {
  link: boolean;
  busy: boolean;
  email?: string;
  preview: boolean;
  onSubmit: (code: string) => void;
  onResend: () => void;
};

export function CodeForm({ link, busy, email, preview, onSubmit, onResend }: Props) {
  const action = link ? 'link' : 'login';
  const digits = email ? 6 : 12;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(String(new FormData(event.currentTarget).get('code')).trim());
      }}
    >
      <h1>{email ? 'Проверь почту' : 'Код из Telegram'}</h1>
      {!email ? (
        <>
          <p>Отправь боту /{action} в личном чате и введи код здесь.</p>
          <a
            className="button secondary"
            target="_blank"
            rel="noopener noreferrer"
            href={`https://t.me/wishwishonly_bot?start=${action}`}
          >
            Открыть бота ↗
          </a>
        </>
      ) : preview ? (
        <p>Тестовое письмо для {email} доступно в Mailpit на компьютере разработчика.</p>
      ) : (
        <p>Письмо отправлено на {email}</p>
      )}
      <label>
        Код действует 10 минут
        <input
          name="code"
          required
          autoComplete="one-time-code"
          inputMode="numeric"
          pattern={`[0-9]{${digits}}`}
          placeholder={`${digits} цифр`}
        />
      </label>
      <Button type="submit" disabled={busy}>
        {link ? 'Подтвердить привязку' : 'Войти'}
      </Button>
      {email && (
        <Button variant="plain" disabled={busy} onClick={onResend}>
          Запросить новый код
        </Button>
      )}
    </form>
  );
}
