import { Gift, House, Plus, UserRound, UsersRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { unread } from '../../modules/wishlists/api';
import { Button } from '../../shared/components/Button';

const tabs = [
  ['welcome', House],
  ['lists', Gift],
  ['create', Plus],
  ['friends', UsersRound],
  ['profile', UserRound],
] as const;
export type Tab = (typeof tabs)[number][0];
export function Navigation({ page, go }: { page: Tab; go: (tab: Tab) => void }) {
  const { t } = useTranslation();
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (page === 'friends') {
      setCount(0);
      return;
    }
    let alive = true;
    const poll = () => {
      if (!document.hidden)
        void unread()
          .then((n) => {
            if (alive) setCount(n);
          })
          .catch(() => {});
    };
    poll();
    const timer = setInterval(poll, 15000);
    window.addEventListener('focus', poll);
    return () => {
      alive = false;
      clearInterval(timer);
      window.removeEventListener('focus', poll);
    };
  }, [page]);
  return (
    <nav className="fixed bottom-0 inset-x-0 mx-auto z-20 max-w-[460px] rounded-t-3xl bg-white border-t border-ink/10 shadow-[0_-5px_24px_#101d3d0a] grid grid-cols-5 items-center justify-items-center pt-2 app-nav">
      {tabs.map(([tab, Icon]) =>
        tab === 'create' ? (
          <Button key={tab} size="icon" aria-label={t('lists.create')} onClick={() => go(tab)}>
            <Plus />
          </Button>
        ) : (
          <button
            key={tab}
            type="button"
            className="relative grid gap-1 justify-items-center text-[10px] min-[360px]:text-xs font-bold py-1 w-full text-muted aria-[current]:text-cherry"
            aria-current={page === tab ? 'page' : undefined}
            onClick={() => go(tab)}
          >
            {tab === 'friends' && page !== 'friends' && count > 0 && (
              <span className="absolute bg-cherry text-white text-[10px] rounded-full min-w-4 px-1 left-[56%] -top-1">
                {count}
              </span>
            )}
            <Icon size={22} strokeWidth={page === tab ? 2.6 : 2} />
            {t(`lists.${tab}`)}
          </button>
        ),
      )}
    </nav>
  );
}
