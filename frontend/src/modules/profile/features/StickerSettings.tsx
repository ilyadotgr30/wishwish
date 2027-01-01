import { Check, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sheet } from '../../../shared/components/Sheet';
import { Decal, themes, useStickers } from '../../../shared/components/StickerTheme';

export function StickerSettings() {
  const { t } = useTranslation();
  const [open, show] = useState(false);
  const { theme, select } = useStickers();
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className="flex items-center gap-2 rounded-2xl bg-white border border-ink/15 px-3 py-2 text-sm font-bold text-left"
        onClick={() => show(true)}
      >
        <Decal pack={theme} className="size-9 text-2xl" />
        <span className="flex-1">{t('stickers.title')}</span>
        <span className="text-muted font-medium">{t(`stickers.${theme}`)}</span>
        <ChevronRight size={17} />
      </button>
      {open && (
        <Sheet title={t('stickers.title')} onClose={() => show(false)}>
          <div className="grid gap-3">
            {themes.map((pack) => (
              <motion.button
                type="button"
                key={pack}
                aria-pressed={theme === pack}
                whileTap={{ scale: 0.98 }}
                className="bg-white p-2 flex items-center rounded-[20px] text-left gap-3 border-2 border-ink/10 aria-pressed:border-ink aria-pressed:shadow-stamp"
                onClick={() => {
                  select(pack);
                  show(false);
                }}
              >
                <span
                  data-pack={pack}
                  className="sticker-paper relative w-[44%] max-w-36 h-20 rounded-[13px] text-[30px]"
                >
                  <Decal
                    pack={pack}
                    index={1}
                    className="absolute left-[3%] top-1 w-[40%] -rotate-12"
                  />
                  <Decal
                    pack={pack}
                    index={2}
                    className="absolute right-[3%] bottom-1 w-[40%] rotate-12"
                  />
                  <Decal
                    pack={pack}
                    className="absolute inset-x-1/4 w-1/2 h-full text-[42px] drop-shadow-sm"
                  />
                </span>
                <span className="flex-1 font-bold">{t(`stickers.${pack}`)}</span>
                {theme === pack && <Check size={19} className="mr-1" />}
              </motion.button>
            ))}
            <p className="text-muted text-sm">{t('stickers.hint')}</p>
          </div>
        </Sheet>
      )}
    </>
  );
}
