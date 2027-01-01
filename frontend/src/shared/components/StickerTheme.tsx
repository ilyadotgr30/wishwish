import { motion } from 'motion/react';
import { createContext, type ReactNode, useContext, useState } from 'react';
import { Gift } from './Gift';
import { Star, Sticker } from './Sticker';

export const themes = ['paper', 'pop', 'space'] as const;
type Theme = (typeof themes)[number];
const art = { pop: ['wink', 'sun', 'pinky'], space: ['orbit', 'star', 'moon'] } as const;
const Context = createContext<{ theme: Theme; select: (theme: Theme) => void }>({
  theme: 'paper',
  select: () => {},
});
export function useStickers() {
  return useContext(Context);
}
function read(key: string): Theme {
  try {
    const saved = localStorage.getItem(key);
    return themes.find((t) => t === saved) ?? 'paper';
  } catch {
    return 'paper';
  }
}
export function StickerProvider({ account, children }: { account?: string; children: ReactNode }) {
  const key = `wishwish.stickers.${account}`;
  const [theme, setTheme] = useState<Theme>(() => (account ? read(key) : 'paper'));
  function select(next: Theme) {
    setTheme(next);
    try {
      localStorage.setItem(key, next);
    } catch {
      /* Keep the selection in memory in restricted webviews. */
    }
  }
  return <Context.Provider value={{ theme, select }}>{children}</Context.Provider>;
}
export function Decal({
  pack,
  index = 0,
  className = '',
}: {
  pack: Theme;
  index?: 0 | 1 | 2;
  className?: string;
}) {
  return (
    <span aria-hidden className={`inline-grid place-items-center shrink-0 ${className}`}>
      {pack === 'paper' ? (
        <Sticker value={(['🎁', '🎂', '💌'] as const)[index]} />
      ) : (
        <img
          alt=""
          draggable={false}
          src={`/stickers/${art[pack][index]}.svg`}
          className="size-full object-contain"
        />
      )}
    </span>
  );
}
export function BrandAccent() {
  const { theme } = useStickers();
  return theme === 'paper' ? (
    <Star />
  ) : (
    <Decal pack={theme} index={theme === 'space' ? 1 : 0} className="size-7" />
  );
}
export function FeatureArt() {
  const { theme } = useStickers();
  if (theme === 'paper') return <Gift />;
  return (
    <div aria-hidden className="relative aspect-[320/226]">
      <Decal pack={theme} index={1} className="absolute w-[34%] left-0 top-[6%] -rotate-12" />
      <Decal
        pack={theme}
        index={2}
        className="absolute w-[34%] right-0 bottom-[10%] rotate-[21deg]"
      />
      <motion.div
        key={theme}
        initial={{ rotate: -12, scale: 0.8 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 290, damping: 13 }}
        className="absolute inset-y-0 inset-x-[19%]"
      >
        <Decal pack={theme} className="size-full drop-shadow-[0_4px_0_#101d3d22]" />
      </motion.div>
    </div>
  );
}
