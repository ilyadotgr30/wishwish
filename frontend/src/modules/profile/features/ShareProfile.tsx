import { Check, Link2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../shared/components/Button';
import { Input } from '../../../shared/components/Input';

export function ShareProfile({ id }: { id: string }) {
  const { t } = useTranslation();
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle');
  const url = new URL('/', window.location.origin);
  url.searchParams.set('profile', id);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url.href);
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  }
  return (
    <>
      <Button
        variant="secondary"
        icon={status === 'copied' ? <Check size={18} /> : <Link2 size={18} />}
        onClick={copy}
      >
        {t(status === 'copied' ? 'profile.copied' : 'profile.copy')}
      </Button>
      {status === 'manual' && (
        <Input
          readOnly
          label={t('profile.link')}
          value={url.href}
          onFocus={(e) => e.target.select()}
        />
      )}
      {['127.0.0.1', 'localhost'].includes(url.hostname) && (
        <small className="text-muted">{t('profile.local')}</small>
      )}
    </>
  );
}
