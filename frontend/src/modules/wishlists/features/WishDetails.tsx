import type { Wish } from '@wishwish/contracts';
import { ExternalLink, Pencil } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, buttonStyle } from '../../../shared/components/Button';
import { Sheet } from '../../../shared/components/Sheet';
import { FeatureArt, useStickers } from '../../../shared/components/StickerTheme';

type Props = {
  wish: Wish;
  listTitle: string;
  onClose: () => void;
  onEdit?: (wish: Wish) => void;
};

export function WishDetails({ wish, listTitle, onClose, onEdit }: Props) {
  const { t } = useTranslation();
  const { theme } = useStickers();
  return (
    <Sheet title={t('lists.wish')} onClose={onClose}>
      <div className="grid gap-5 text-left [overflow-wrap:anywhere]">
        {wish.photo ? (
          <img
            className="w-full max-h-[42dvh] object-contain rounded-3xl bg-white"
            src={wish.photo}
            alt={wish.title}
          />
        ) : (
          <div data-pack={theme} className="sticker-paper grid place-items-center rounded-3xl py-4">
            <div className="w-36">
              <FeatureArt />
            </div>
          </div>
        )}
        <div>
          <p className="text-sm font-semibold text-muted mb-1">{listTitle}</p>
          <h2 className="text-2xl leading-tight tracking-tight font-extrabold">{wish.title}</h2>
        </div>
        {wish.url && (
          <a href={wish.url} target="_blank" rel="noreferrer" className={buttonStyle()}>
            {t('lists.visit')} <ExternalLink size={18} />
          </a>
        )}
        {onEdit && (
          <Button
            variant="secondary"
            icon={<Pencil size={18} />}
            onClick={() => {
              onClose();
              onEdit(wish);
            }}
          >
            {t('lists.editWish')}
          </Button>
        )}
      </div>
    </Sheet>
  );
}
