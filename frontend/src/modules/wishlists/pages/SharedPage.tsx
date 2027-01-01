import type { SharedList } from '@wishwish/contracts';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { buttonStyle } from '../../../shared/components/Button';
import { Loader } from '../../../shared/components/Loader';
import { telegram } from '../../../shared/lib/telegram';
import { openList, publicLists } from '../api';
import { Card } from '../widgets/Card';
import { Details } from '../widgets/Details';

export function SharedPage({ id }: { id: string }) {
  const { t } = useTranslation();
  const [list, set] = useState<SharedList | null>();
  useEffect(() => {
    telegram?.ready();
    openList(id)
      .then(set)
      .catch(() => set(null));
  }, [id]);
  if (list === undefined) return <Loader />;
  return (
    <div className="grid gap-6">
      {list ? <Details list={list} /> : <p role="status">{t('lists.unavailable')}</p>}
      <a className={buttonStyle()} href="/">
        {t('common.open')}
      </a>
    </div>
  );
}
export function PublicLists({ id }: { id: string }) {
  const [lists, set] = useState<SharedList[]>([]);
  useEffect(() => {
    publicLists(id)
      .then(set)
      .catch(() => set([]));
  }, [id]);
  return (
    <>
      {lists.map((l) => (
        <Card key={l.shareId} list={l} onOpen={() => location.assign(`/?list=${l.shareId}`)} />
      ))}
    </>
  );
}
