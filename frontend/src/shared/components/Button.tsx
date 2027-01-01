import { LoaderCircle } from 'lucide-react';
import { type HTMLMotionProps, motion } from 'motion/react';
import type { ReactNode } from 'react';

const variants = {
  primary: 'bg-cherry text-white border-ink shadow-stamp hover:bg-[#c32222]',
  secondary: 'bg-ice text-ink border-ink shadow-stamp hover:bg-[#c3d9ff]',
  paper: 'bg-white text-ink border-ink shadow-stamp hover:bg-butter',
  ink: 'bg-ink text-white border-ink shadow-[0_3px_0_#91afd6]',
  ghost: 'border-transparent text-muted hover:bg-ink/5',
  link: 'border-transparent text-cherry hover:underline underline-offset-4',
};
const sizes = {
  md: 'min-h-14 px-5 py-3 text-base rounded-[19px]',
  sm: 'min-h-10 px-3 py-2 text-sm rounded-[14px]',
  icon: 'size-11 rounded-full',
};
type Options = { variant?: keyof typeof variants; size?: keyof typeof sizes; full?: boolean };
type Props = Omit<HTMLMotionProps<'button'>, 'children'> &
  Options & {
    children: ReactNode;
    loading?: boolean;
    icon?: ReactNode;
  };

export function buttonStyle({ variant = 'primary', size = 'md', full = true }: Options = {}) {
  return `inline-flex items-center gap-2.5 justify-center font-bold leading-tight border-[1.5px] transition-colors disabled:opacity-55 ${variants[variant]} ${sizes[size]} ${full && size !== 'icon' ? 'w-full' : ''}`;
}

export function Button({
  children,
  variant,
  size,
  full,
  loading,
  disabled,
  icon,
  className = '',
  type = 'button',
  ...props
}: Props) {
  return (
    <motion.button
      type={type}
      className={`${buttonStyle({ variant, size, full })} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      whileTap={disabled || loading ? undefined : { y: 2, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 520, damping: 25 }}
      {...props}
    >
      {loading ? <LoaderCircle aria-hidden size={19} className="animate-spin" /> : icon}
      {children}
    </motion.button>
  );
}
