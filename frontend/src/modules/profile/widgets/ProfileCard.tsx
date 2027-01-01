import type { PublicProfile } from '@wishwish/contracts';
import { Cake, Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar } from '../../../shared/components/Avatar';
import { Decal, useStickers } from '../../../shared/components/StickerTheme';
import { formatDate } from '../../../shared/lib/date';

export function ProfileCard({ user }: { user: PublicProfile }) {
  const { i18n, t } = useTranslation();
  const { theme } = useStickers();
  return (
    <div className="text-center">
      <div
        data-pack={theme}
        className="sticker-paper relative mx-auto w-40 rounded-xl py-3 -rotate-3 shadow-sm"
      >
        <div aria-hidden className="absolute -top-2 left-1/4 w-1/2 h-5 rotate-6 bg-butter/90" />
        {theme !== 'paper' && (
          <Decal pack={theme} index={1} className="absolute -left-4 top-1 size-11 -rotate-12" />
        )}
        <div className="rotate-3">
          <Avatar name={user.name} src={user.photoUrl} />
        </div>
        <span
          className="absolute -right-2 bottom-1 text-[36px] leading-none rotate-12 text-cherry"
          aria-hidden
        >
          {theme === 'paper' ? (
            <Heart size={36} fill="currentColor" strokeWidth={1.5} />
          ) : (
            <Decal pack={theme} className="size-14 -mr-3 -mb-3 drop-shadow-sm" />
          )}
        </span>
      </div>
      <h1 className="title mt-6">{user.name}</h1>
      {user.bio && <p className="intro whitespace-pre-wrap mt-2">{user.bio}</p>}
      {user.birthday && (
        <p className="inline-flex items-center gap-2 bg-butter rounded-lg text-sm font-semibold px-3 py-1.5 mt-3 -rotate-2">
          <Cake size={16} />
          <span className="sr-only">{t('date.birthday')}</span>
          {formatDate(user.birthday, i18n.language)}
        </p>
      )}
    </div>
  );
}
