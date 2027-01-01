import * as Dialog from '@radix-ui/react-dialog';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { type CalendarDate, formatDate } from '../lib/date';
import { Button } from './Button';
import { Dropdown } from './Dropdown';

type Props = {
  label: string;
  value: CalendarDate | null;
  onChange: (value: CalendarDate | null) => void;
  optionalYear?: boolean;
  minYear?: number;
  maxDate?: Date;
  hint?: string;
};

export function DatePicker({
  label,
  value,
  onChange,
  optionalYear = false,
  minYear = 1900,
  maxDate,
  hint,
}: Props) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const [open, setOpen] = useState(false);
  const now = new Date();
  const maxYear = maxDate?.getFullYear() ?? now.getFullYear() + 10;
  const [year, setYear] = useState<number>();
  const [month, setMonth] = useState(1);
  const [day, setDay] = useState<number>();
  const monthFormat = new Intl.DateTimeFormat(locale, { month: 'long' });
  const months = Array.from({ length: 12 }, (_, i) => {
    const text = monthFormat.format(new Date(2000, i, 1));
    return { value: String(i + 1), label: text.slice(0, 1).toUpperCase() + text.slice(1) };
  });
  const years = Array.from({ length: maxYear - minYear + 1 }, (_, i) => ({
    label: String(maxYear - i),
    value: String(maxYear - i),
  }));
  if (optionalYear) years.unshift({ value: 'none', label: t('date.noYear') });
  const dayCount = new Date(year ?? 2000, month, 0).getDate();
  const mondayFirst = locale === 'ru';
  const offset = year ? (new Date(year, month - 1, 1).getDay() + (mondayFirst ? 6 : 0)) % 7 : 0;
  function disabled(d: number) {
    return !!(year && maxDate && new Date(year, month - 1, d) > maxDate);
  }
  function move(delta: number) {
    const next = month + delta;
    if (year && (next < 1 || next > 12)) setYear(year + delta);
    setMonth(((next + 11) % 12) + 1);
  }
  function commit(date: CalendarDate | null) {
    onChange(date);
    setOpen(false);
  }
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setMonth(value?.month ?? now.getMonth() + 1);
          setDay(value?.day);
          setYear(value?.year ?? (optionalYear ? undefined : Math.min(maxYear, now.getFullYear())));
        }
        setOpen(next);
      }}
    >
      <Dialog.Trigger className="block text-left w-full rounded-2xl">
        <span className="block text-sm font-bold mb-1.5">{label}</span>
        <span className="field-shell">
          <CalendarDays size={19} className="text-muted" />
          <span className={value ? 'font-semibold' : 'text-muted'}>
            {value ? formatDate(value, locale) : t('date.choose')}
          </span>
          <ChevronRight className="ml-auto" size={18} />
        </span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-[2px]" />
        <Dialog.Content
          className="fixed bottom-0 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 left-1/2 -translate-x-1/2 z-50 w-full max-w-[410px] outline-none"
          aria-describedby={undefined}
        >
          <motion.div
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="bg-milk rounded-t-[28px] sm:rounded-[28px] max-h-[92dvh] overflow-y-auto px-3 py-5 min-[365px]:px-5 pb-[max(24px,env(safe-area-inset-bottom))]"
          >
            <div className="flex items-center justify-between mb-4">
              <Dialog.Title className="relative isolate font-extrabold text-xl tracking-tight before:absolute before:-inset-x-1 before:bottom-0 before:-z-10 before:h-3 before:-rotate-2 before:bg-butter">
                {label}
              </Dialog.Title>
              <Dialog.Close
                className="bg-white border border-ink/15 rounded-full size-10 grid place-items-center"
                aria-label={t('common.close')}
              >
                <X size={19} />
              </Dialog.Close>
            </div>
            <div className="grid grid-cols-[28px_minmax(0,1.1fr)_minmax(0,1fr)_28px] items-center gap-1">
              <button
                type="button"
                className="h-11 grid place-items-center disabled:opacity-30"
                disabled={year === minYear && month === 1}
                onClick={() => move(-1)}
                aria-label={t('date.previous')}
              >
                <ChevronLeft size={20} />
              </button>
              <Dropdown
                label={t('date.month')}
                value={String(month)}
                onChange={(v) => setMonth(Number(v))}
                options={months}
              />
              <Dropdown
                label={t('date.year')}
                value={String(year ?? 'none')}
                onChange={(v) => setYear(v === 'none' ? undefined : Number(v))}
                options={years}
              />
              <button
                type="button"
                className="h-11 grid place-items-center disabled:opacity-30"
                disabled={year === maxYear && month === 12}
                onClick={() => move(1)}
                aria-label={t('date.next')}
              >
                <ChevronRight size={20} />
              </button>
            </div>
            <motion.div
              key={`${year}-${month}`}
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-7 gap-y-1 my-4 text-center"
            >
              {year &&
                Array.from({ length: 7 }, (_, i) => {
                  const weekday = new Date(2024, 0, mondayFirst ? i + 1 : i);
                  return (
                    <span key={weekday.getDay()} className="text-xs text-muted mb-1">
                      {weekday.toLocaleDateString(locale, { weekday: 'short' })}
                    </span>
                  );
                })}
              {Array.from({ length: dayCount }, (_, i) => {
                const d = i + 1;
                const selected = day === d && !disabled(d);
                return (
                  <button
                    key={d}
                    type="button"
                    style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
                    disabled={disabled(d)}
                    aria-pressed={selected}
                    aria-label={formatDate({ day: d, month, year }, locale)}
                    className={`relative isolate rounded-full size-full min-h-10 text-sm font-bold disabled:opacity-25 ${selected ? 'text-ink' : 'enabled:hover:bg-butter'}`}
                    onClick={() => setDay(d)}
                  >
                    {selected && (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 52 44"
                        className="absolute inset-0 -z-10 size-full overflow-visible"
                      >
                        <motion.path
                          d="M37 6C15 -1 0 14 4 28S37 47 46 28C54 9 30 -1 12 12"
                          fill="none"
                          stroke="var(--color-cherry)"
                          strokeWidth="3"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.25 }}
                        />
                      </svg>
                    )}
                    {d}
                  </button>
                );
              })}
            </motion.div>
            {hint && <p className="mb-3 text-center text-sm text-muted">{hint}</p>}
            <div className="grid grid-cols-[2fr_3fr] gap-3">
              <Button variant="ghost" onClick={() => commit(null)}>
                {t('common.clear')}
              </Button>
              <Button
                disabled={!day || day > dayCount || disabled(day)}
                onClick={() => day && commit({ day, month, year })}
              >
                {t('common.done')}
              </Button>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
