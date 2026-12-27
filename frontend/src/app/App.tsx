import type { AuthMethod } from '@wishwish/contracts';
import { useState } from 'react';
import { AuthFlow } from '../auth/AuthFlow';
import { Login } from '../auth/Login';
import { ProfileForm } from '../profile/ProfileForm';
import { ProfileView } from '../profile/ProfileView';
import { Welcome } from '../profile/Welcome';
import { mini } from '../shared/telegram';
import { Button } from '../shared/ui/Button';
import { useSession } from './useSession';
import './style.css';

type Page = 'welcome' | 'profile' | 'edit' | AuthMethod;

export function App() {
  const session = useSession();
  const { user, busy, error } = session;
  const [page, setPage] = useState<Page>('welcome');

  function go(next: Page) {
    session.clearError();
    setPage(next);
  }

  function screen() {
    if (session.loading) return <p>Получаем профиль…</p>;
    if (page === 'email' || page === 'telegram') {
      return (
        <AuthFlow
          method={page}
          link={!!user}
          onCancel={() => go(user ? 'profile' : 'welcome')}
          onExpired={() => {
            setPage('welcome');
            session.expire();
          }}
          onSuccess={(profile) => {
            session.setUser(profile);
            go(user ? 'profile' : 'welcome');
          }}
        />
      );
    }
    if (!user)
      return mini ? (
        <Button onClick={() => location.reload()}>Повторить</Button>
      ) : (
        <Login onChoose={go} />
      );

    if (page === 'edit') {
      return (
        <ProfileForm
          user={user}
          busy={busy}
          onCancel={() => go('profile')}
          onSave={(fields) => session.save(fields, () => go('profile'))}
        />
      );
    }
    if (page === 'profile') {
      return (
        <ProfileView
          user={user}
          busy={busy}
          onEdit={() => go('edit')}
          onLink={go}
          onBack={() => go('welcome')}
          onLogout={mini ? undefined : session.signOut}
        />
      );
    }
    return <Welcome user={user} onOpen={() => go('profile')} />;
  }

  return (
    <main>
      <header>wishwish</header>
      <section aria-live="polite">
        {screen()}
        {error && <p role="alert">{error}</p>}
      </section>
    </main>
  );
}
