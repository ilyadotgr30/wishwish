import type { AuthMethod } from '@wishwish/contracts';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthFlow } from '../modules/auth/features/AuthFlow';
import { LoginPage } from '../modules/auth/pages/LoginPage';
import { EditProfilePage } from '../modules/profile/pages/EditProfilePage';
import { ProfilePage } from '../modules/profile/pages/ProfilePage';
import { PublicPage } from '../modules/profile/pages/PublicPage';
import { WelcomePage } from '../modules/profile/pages/WelcomePage';
import { LibraryPage } from '../modules/wishlists/pages/LibraryPage';
import { SharedPage } from '../modules/wishlists/pages/SharedPage';
import { Button } from '../shared/components/Button';
import { Loader } from '../shared/components/Loader';
import { StickerProvider } from '../shared/components/StickerTheme';
import { invitedBy, mini } from '../shared/lib/telegram';
import { AppLayout } from './layouts/AppLayout';
import { Navigation, type Tab } from './layouts/Navigation';
import { useSession } from './useSession';
import './style.css';

type Page = Tab | 'edit' | AuthMethod;

export function App() {
  const list = new URLSearchParams(location.search).get('list');
  if (list)
    return (
      <AppLayout page="shared">
        <SharedPage id={list} />
      </AppLayout>
    );
  const id = new URLSearchParams(location.search).get('profile');
  return id ? (
    <AppLayout page="public">
      <PublicPage id={id} />
    </AppLayout>
  ) : (
    <AccountApp />
  );
}

function AccountApp() {
  const { t } = useTranslation();
  const session = useSession();
  const { user, busy, error } = session;
  const params = new URLSearchParams(location.search);
  const entry =
    invitedBy || params.get('tab') === 'friends'
      ? 'friends'
      : params.get('tab') === 'lists'
        ? 'lists'
        : 'welcome';
  const [page, setPage] = useState<Page>(entry);
  const [newList, setNewList] = useState(entry === 'lists' && params.get('action') === 'new-list');

  const [revision, refresh] = useState(0);
  const [quick, setQuick] = useState(false);
  const tab =
    user && (page === 'lists' || page === 'friends' || page === 'profile' || page === 'welcome')
      ? page
      : null;
  function go(next: Page) {
    if (next === page && (page === 'lists' || page === 'friends')) refresh((n) => n + 1);
    if (user) setNewList(false);
    setQuick(next === 'create');
    if (next === 'create') next = 'lists';
    window.scrollTo(0, 0);
    session.clearError();
    setPage(next);
  }

  function screen() {
    if (session.loading) return <Loader />;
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
            go(user ? 'profile' : entry);
          }}
        />
      );
    }
    if (!user)
      return mini ? (
        <Button onClick={() => location.reload()}>{t('common.retry')}</Button>
      ) : (
        <LoginPage onChoose={go} />
      );

    if (page === 'lists' || page === 'friends')
      return (
        <LibraryPage
          key={revision}
          userId={user.id}
          friends={page === 'friends'}
          quick={quick}
          newList={newList}
          close={() => setQuick(false)}
          expire={session.expire}
        />
      );
    if (page === 'edit') {
      return (
        <EditProfilePage
          user={user}
          busy={busy}
          onCancel={() => go('profile')}
          onSave={(fields) => session.save(fields, () => go('profile'))}
        />
      );
    }
    if (page === 'profile') {
      return (
        <ProfilePage
          user={user}
          busy={busy}
          onEdit={() => go('edit')}
          onLink={go}
          onLogout={mini ? undefined : session.signOut}
        />
      );
    }
    return <WelcomePage user={user} onOpen={go} />;
  }

  return (
    <StickerProvider key={user?.id} account={user?.id}>
      <AppLayout
        navigation={!!tab}
        page={session.loading ? 'loading' : user ? page : `guest-${page}`}
      >
        {screen()}
        {error && (
          <p role="alert" className="text-cherry text-sm mt-4">
            {t(error)}
          </p>
        )}
      </AppLayout>
      {tab && <Navigation page={tab} go={go} />}
    </StickerProvider>
  );
}
