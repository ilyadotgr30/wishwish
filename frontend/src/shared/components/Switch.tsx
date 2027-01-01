import { motion } from 'motion/react';
import { useId } from 'react';

export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description: string;
}) {
  const descriptionId = useId();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-describedby={descriptionId}
      onClick={() => onChange(!checked)}
      className="flex items-start gap-4 w-full py-1 text-left"
    >
      <span className="flex-1">
        <span className="block font-bold text-sm leading-7">{label}</span>
        <span id={descriptionId} className="block text-muted text-[13px] leading-5 mt-1">
          {description}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`shrink-0 rounded-full p-[3px] w-12 transition-colors ${checked ? 'bg-ink' : 'bg-ink/25'}`}
      >
        <motion.span
          initial={false}
          animate={{ x: checked ? 20 : 0 }}
          transition={{ type: 'spring', stiffness: 480, damping: 30 }}
          className="block rounded-full bg-white shadow-sm size-[22px]"
        />
      </span>
    </button>
  );
}
