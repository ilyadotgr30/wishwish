import { motion } from 'motion/react';
import { FeatureArt, useStickers } from './StickerTheme';

export function GiftSticker() {
  const { theme } = useStickers();
  return (
    <motion.div
      initial={{ rotate: -7, scale: 0.91 }}
      animate={{ rotate: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 230, damping: 14 }}
      className="relative mx-auto w-[min(34svh,85%,300px)] mb-6"
    >
      <div
        aria-hidden
        data-pack={theme}
        className="sticker-paper absolute inset-x-[14%] inset-y-[10%] rotate-[7deg] border-[6px] border-white shadow-md"
      />
      <div
        aria-hidden
        className="absolute top-[4%] left-[37%] h-[11%] w-[31%] -rotate-[8deg] bg-butter/90"
      />
      <div className="relative top-2">
        <FeatureArt />
      </div>
    </motion.div>
  );
}
