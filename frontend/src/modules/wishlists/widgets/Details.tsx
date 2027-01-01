import type { SharedList, Wish } from '@wishwish/contracts';
import { ChevronRight, ExternalLink, Gift, Pencil } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../shared/components/Button';
import { Input } from '../../../shared/components/Input';
import { WishDetails } from '../features/WishDetails';
import { Cover, modes } from './Card';

export function Copy({ value, label }: { value: string; label: string }) {
  const { t } = useTranslation();
  const [status, set] = useState('idle');
  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            set('ok');
          } catch {
            set('manual');
          }
        }}
      >
        {status === 'ok' ? t('profile.copied') : label}
      </Button>
      {status === 'manual' && (
        <Input readOnly label={label} value={value} onFocus={(e) => e.target.select()} />
      )}
    </>
  );
}

export function Details({
  list,
  onEdit,
  children,
}: {
  list: SharedList;
  onEdit?: (wish: Wish) => void;
  children?: ReactNode;
}) {
  const { t, i18n } = useTranslation();
  const [selectedId, select] = useState<string>();
  const selected = list.wishes.find((wish) => wish.id === selectedId);
  const Icon = modes[list.visibility];
  return (
    <div className="grid gap-4 text-left">
      <div className="flex items-center gap-3">
        <Cover list={list} view="rows" />
        <div>
          <h1 className="font-extrabold text-xl leading-tight">{list.title}</h1>
          <p className="text-sm flex items-center gap-1 mt-1 text-muted">
            <Icon size={15} />
            {t(`lists.${list.visibility}`)}
          </p>
          {list.event && (
            <p className="text-sm">
              {new Date(`${list.event}T00:00:00`).toLocaleDateString(i18n.language, {
                dateStyle: 'long',
              })}
            </p>
          )}
        </div>
      </div>
      {list.description && <p className="whitespace-pre-line text-muted">{list.description}</p>}
      {children}
      <strong>{t('lists.count', { count: list.wishes.length })}</strong>
      {list.wishes.map((w) => (
        <div
          key={w.id}
          className="relative flex items-center gap-3 rounded-2xl bg-white border border-ink/10 p-3 hover:border-ink/30"
        >
          {w.photo ? (
            <img className="rounded-xl shrink-0 size-14 object-cover" src={w.photo} alt="" />
          ) : (
            <span className="grid place-items-center size-14 shrink-0 bg-ice/60 rounded-xl">
              <Gift size={25} aria-hidden />
            </span>
          )}
          <div className="flex-1 min-w-0 font-bold [overflow-wrap:anywhere]">
            <button
              type="button"
              className="text-left after:absolute after:inset-0 after:rounded-2xl"
              aria-haspopup="dialog"
              onClick={() => select(w.id)}
            >
              {w.title}
            </button>
            {w.url && (
              <a
                href={w.url}
                target="_blank"
                rel="noreferrer"
                className="relative flex w-fit gap-1 items-center text-cherry text-sm"
              >
                {t('lists.visit')}
                <ExternalLink size={14} />
              </a>
            )}
          </div>
          {onEdit ? (
            <Button
              className="relative shrink-0"
              size="icon"
              variant="ghost"
              aria-label={t('lists.editWish')}
              onClick={() => onEdit(w)}
            >
              <Pencil size={18} />
            </Button>
          ) : (
            <ChevronRight className="shrink-0 text-muted" size={18} aria-hidden />
          )}
        </div>
      ))}
      {selected && (
        <WishDetails
          wish={selected}
          listTitle={list.title}
          onClose={() => select(undefined)}
          onEdit={onEdit}
        />
      )}
    </div>
  );
}
