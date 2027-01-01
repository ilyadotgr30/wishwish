import type { Wishlist } from '@wishwish/contracts';
import { LayoutGrid, PanelsTopLeft, Plus, Rows3, SlidersHorizontal, Sparkle } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../shared/components/Button';
import { Dropdown } from '../../../shared/components/Dropdown';
import { Star, Sticker } from '../../../shared/components/Sticker';
import { Decal, useStickers } from '../../../shared/components/StickerTheme';
import { Card, type View, visibility } from './Card';

const layouts = { rows: Rows3, grid: LayoutGrid, collage: PanelsTopLeft };
function read(key: string): View {
  try {
    const value = localStorage.getItem(key);
    if (value === 'grid' || value === 'collage') return value;
  } catch {}
  return 'rows';
}
function Empty() {
  const { theme } = useStickers();
  const { t } = useTranslation();
  return (
    <div className="text-center my-7">
      <motion.div
        aria-hidden
        initial={{ scale: 0.88, rotate: -3 }}
        animate={{ scale: 1, rotate: 0 }}
        className="relative w-56 h-44 mx-auto"
      >
        <div className="absolute left-3 top-7 size-28 rounded-xl bg-blush border-[6px] border-white shadow-md -rotate-[17deg] grid place-items-center text-5xl">
          {theme === 'paper' ? (
            <Sticker value="🎂" />
          ) : (
            <Decal pack={theme} index={1} className="size-20" />
          )}
        </div>
        <div className="absolute right-3 top-5 size-28 rounded-xl bg-butter border-[6px] border-white shadow-md rotate-[16deg] grid place-items-center text-5xl">
          {theme === 'paper' ? (
            <Sticker value="🎧" />
          ) : (
            <Decal pack={theme} index={2} className="size-20" />
          )}
        </div>
        <div
          data-pack={theme}
          className="absolute left-14 top-12 w-28 h-[122px] pb-2 rounded-lg sticker-paper border-[6px] border-b-[16px] border-white shadow-md -rotate-6 grid place-items-center text-6xl"
        >
          {theme === 'paper' ? <Sticker value="💌" /> : <Decal pack={theme} className="size-20" />}
          <span className="absolute w-16 h-5 bg-butter/90 -top-3 rotate-12" />
        </div>
        <span className="absolute -left-1 top-0 text-4xl text-cherry">
          <Star />
        </span>
        <span className="absolute right-0 bottom-2 text-3xl">
          <Sparkle size={27} />
        </span>
      </motion.div>
      <h2 className="font-hand text-[34px] font-bold mt-5 leading-none -rotate-2">
        {t('lists.empty')}
      </h2>
      <p className="text-muted mt-4 mx-auto max-w-[290px]">{t('lists.start')}</p>
    </div>
  );
}
export function Collection({
  lists,
  userId,
  open,
  create,
}: {
  lists: Wishlist[];
  userId: string;
  open: (id: string) => void;
  create: () => void;
}) {
  const { t } = useTranslation();
  const key = `wishwish.view.${userId}`;
  const [view, setView] = useState(() => read(key));
  const [filter, setFilter] = useState('all');
  const shown = lists.filter((l) => filter === 'all' || l.visibility === filter);
  return (
    <div className="text-left grid gap-5">
      <header className="flex justify-between gap-2 items-center">
        <h1 className="title">{t('lists.mine')}</h1>
        {!!lists.length && (
          <Button size="icon" aria-label={t('lists.new')} onClick={create}>
            <Plus />
          </Button>
        )}
      </header>
      {!lists.length ? (
        <div>
          <Empty />
          <Button icon={<Plus size={20} />} onClick={create}>
            {t('lists.first')}
          </Button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap justify-between gap-2 items-center">
            <Dropdown
              compact
              label={t('lists.filter')}
              icon={<SlidersHorizontal size={15} />}
              value={filter}
              onChange={setFilter}
              options={['all' as const, ...visibility].map((value) => ({
                value,
                label: t(`lists.${value}`),
              }))}
            />
            <div className="flex bg-ink/5 rounded-full p-1">
              {(Object.keys(layouts) as View[]).map((v) => {
                const Icon = layouts[v];
                return (
                  <button
                    key={v}
                    type="button"
                    className="rounded-full size-9 grid place-items-center text-muted aria-pressed:bg-ink aria-pressed:text-white"
                    aria-label={t(`lists.${v}`)}
                    title={t(`lists.${v}`)}
                    aria-pressed={view === v}
                    onClick={() => {
                      setView(v);
                      try {
                        localStorage.setItem(key, v);
                      } catch {}
                    }}
                  >
                    <Icon size={18} />
                  </button>
                );
              })}
            </div>
          </div>
          {!shown.length && <p className="text-muted">{t('lists.noResults')}</p>}
          <div className={`grid gap-3 ${view === 'rows' ? '' : 'grid-cols-2'}`}>
            {shown.map((l) => (
              <Card list={l} key={l.id} view={view} pinned={l.pinned} onOpen={() => open(l.id)} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
