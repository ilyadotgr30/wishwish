import type { Profile } from '@wishwish/contracts';
import { Avatar } from '../shared/ui/Avatar';
import { Button } from '../shared/ui/Button';
import { Gift } from '../shared/ui/Gift';

export function Welcome({ user, onOpen }: { user: Profile; onOpen: () => void }) {
  return (
    <>
      <Gift />
      <Avatar name={user.name} src={user.photoUrl} />
      <h1>Привет, {user.name.split(' ')[0]}!</h1>
      <p>Собирай желания и делись ими с близкими.</p>
      <Button onClick={onOpen}>Мой профиль →</Button>
    </>
  );
}
