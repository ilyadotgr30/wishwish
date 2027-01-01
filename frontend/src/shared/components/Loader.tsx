import { motion, useReducedMotion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { FeatureArt } from './StickerTheme';

const loop = {
  duration: 1.55,
  repeat: Infinity,
  times: [0, 0.12, 0.38, 0.63, 0.74, 1],
  ease: 'easeInOut' as const,
};

export function Loader() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  return (
    <div role="status" className="grid justify-items-center content-center min-h-[44svh]">
      <span className="sr-only">{t('common.loading')}</span>
      <motion.div
        aria-hidden
        className="w-36 origin-bottom"
        animate={
          reduce
            ? undefined
            : {
                y: [0, 0, -24, 0, -4, 0],
                rotate: [0, -5, 9, -3, 2, 0],
                scaleY: [1, 0.92, 1.04, 0.93, 1.02, 1],
              }
        }
        transition={loop}
      >
        <FeatureArt />
      </motion.div>
      <motion.div
        aria-hidden
        className="w-16 h-1.5 rounded-[50%] bg-ink/15"
        animate={
          reduce
            ? undefined
            : { scaleX: [1, 1.08, 0.62, 1.06, 0.95, 1], opacity: [1, 1, 0.4, 1, 0.9, 1] }
        }
        transition={loop}
      />
      <div aria-hidden className="mt-5 flex gap-2">
        {['bg-ink', 'bg-cherry', 'bg-ink'].map((color, index) => (
          <motion.span
            key={color + String(index)}
            className={`size-2 rounded-full ${color}`}
            animate={reduce ? undefined : { y: [0, -5, 0, 0], opacity: [0.45, 1, 0.45, 0.45] }}
            transition={{
              duration: 1.55,
              delay: index * 0.14,
              repeat: Infinity,
              times: [0, 0.15, 0.3, 1],
            }}
          />
        ))}
      </div>
    </div>
  );
}
