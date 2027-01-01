import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export function Sheet({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-[2px]" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="fixed bottom-0 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 left-1/2 -translate-x-1/2 z-40 w-full max-w-[460px] outline-none"
        >
          <motion.div
            initial={{ y: 35, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="bg-milk rounded-t-[28px] sm:rounded-[28px] max-h-[92dvh] overflow-y-auto px-5 pb-[max(28px,env(safe-area-inset-bottom))]"
          >
            <header className="sticky top-0 bg-milk z-10 py-4 flex items-center justify-between gap-2">
              <Dialog.Title className="text-xl font-extrabold tracking-tight">{title}</Dialog.Title>
              <Dialog.Close
                aria-label={t('common.close')}
                className="rounded-full bg-white border border-ink/15 size-10 grid place-items-center"
              >
                <X size={18} />
              </Dialog.Close>
            </header>
            {children}
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
