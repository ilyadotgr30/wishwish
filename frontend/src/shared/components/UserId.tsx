import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export function UserId({ value }: { value: string }) {
  const { t } = useTranslation();
  const [status, set] = useState<'idle' | 'copied' | 'manual'>('idle');
  return (
    <div>
      <button
        type="button"
        className="inline-flex items-center gap-2 text-sm rounded-full bg-ice/60 px-3 py-2 font-semibold"
        aria-label={t('lists.copyId', { id: value })}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            set('copied');
          } catch {
            set('manual');
          }
        }}
      >
        <span className="text-muted">ID</span>
        {value}
        {status === 'copied' ? <Check size={16} /> : <Copy size={16} />}
      </button>
      {status === 'manual' && (
        <input
          aria-label="WishWish ID"
          className="block w-full text-center rounded-lg bg-white mt-2 p-2"
          value={value}
          readOnly
          onFocus={(e) => e.target.select()}
        />
      )}
      {status === 'copied' && (
        <span role="status" className="block text-sm mt-1 text-muted">
          {t('lists.copiedId')}
        </span>
      )}
    </div>
  );
}
