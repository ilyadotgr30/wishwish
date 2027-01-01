import type { SharedList, Visibility } from '@wishwish/contracts';
import { Globe2, Link2, LockKeyhole, Pin, UsersRound } from 'lucide-react';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Sticker } from '../../../shared/components/Sticker';
import { Decal, useStickers } from '../../../shared/components/StickerTheme';

export const modes = { PRIVATE: LockKeyhole, PUBLIC: Globe2, LINK: Link2, FRIENDS: UsersRound };
export const visibility = Object.keys(modes) as Visibility[];
export type View = 'rows' | 'grid' | 'collage';

export function Cover({ list, view }: { list: SharedList; view: View }) {
  const { theme } = useStickers();
  const photos =
    view === 'collage'
      ? list.wishes.flatMap((w) => (w.photo ? [{ src: w.photo, id: w.id }] : [])).slice(0, 3)
      : [];
  const images = photos.length ? photos : list.photo ? [{ src: list.photo, id: list.shareId }] : [];
  return (
    <span
      aria-hidden
      className={`relative overflow-hidden grid gap-0.5 rounded-[14px] place-content-stretch ${view === 'rows' ? 'size-[76px] shrink-0' : 'w-full aspect-[5/4]'} ${images.length > 1 ? 'grid-cols-[3fr_2fr]' : ''}`}
      style={{ backgroundColor: list.color }}
    >
      {images.length ? (
        images.map(({ src, id }, i) => (
          <span key={id} className={`relative ${!i && images.length === 3 ? 'row-span-2' : ''}`}>
            <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
          </span>
        ))
      ) : (
        <span
          className={`grid place-items-center -rotate-6 drop-shadow-sm ${view === 'rows' ? 'text-4xl' : 'text-5xl'}`}
        >
          <Sticker value={list.emoji} />
        </span>
      )}
      {theme !== 'paper' && !images.length && (
        <Decal
          pack={theme}
          index={view === 'rows' ? 0 : 1}
          className="absolute -right-0.5 bottom-0 w-[35%] rotate-12 drop-shadow-sm"
        />
      )}
    </span>
  );
}
export function Card({
  list,
  view = 'rows',
  onOpen,
  pinned,
  from,
}: {
  list: SharedList;
  view?: View;
  onOpen: () => void;
  pinned?: boolean;
  from?: string;
}) {
  const { t, i18n } = useTranslation();
  const Icon = modes[list.visibility];
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      onClick={onOpen}
      className={`relative w-full min-w-0 text-left rounded-[22px] p-2.5 bg-white border border-ink/15 shadow-[0_3px_0_#101d3d12] hover:border-ink/40 ${view === 'rows' ? 'flex gap-3 items-center' : 'flex flex-col gap-2'}`}
    >
      <Cover list={list} view={view} />
      {pinned && (
        <span className="absolute left-1 top-1 bg-butter rounded-full p-1.5 rotate-12">
          <Pin size={14} aria-label={t('lists.pin')} />
        </span>
      )}
      <span className="grid gap-1 min-w-0 px-0.5">
        <strong className="leading-tight line-clamp-2">{list.title}</strong>
        <span className="text-xs text-muted">
          {from || t('lists.count', { count: list.wishes.length })}
          {list.event &&
            ' · ' +
              new Date(`${list.event}T00:00:00`).toLocaleDateString(i18n.language, {
                day: 'numeric',
                month: 'short',
              })}
        </span>
        <span className="flex items-center gap-1 text-[11px] font-semibold text-muted">
          <Icon size={13} />
          {t(`lists.${list.visibility}`)}
        </span>
      </span>
    </motion.button>
  );
}
