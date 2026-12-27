import type { AuthMethod } from '@wishwish/contracts';
import { Button } from '../shared/ui/Button';
import { Gift } from '../shared/ui/Gift';

export function Login({ onChoose }: { onChoose: (method: AuthMethod) => void }) {
  return (
    <>
      <Gift />
      <h1>Привет!</h1>
      <p>Войди или создай профиль, чтобы собрать свой вишлист.</p>
      <Button onClick={() => onChoose('telegram')}>Войти через Telegram</Button>
      <Button variant="secondary" onClick={() => onChoose('email')}>
        Войти по email
      </Button>
    </>
  );
}
