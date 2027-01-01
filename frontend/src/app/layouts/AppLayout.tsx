import { Globe2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Dropdown } from '../../shared/components/Dropdown';
import { BrandAccent } from '../../shared/components/StickerTheme';
import { changeLanguage } from '../../shared/i18n';

export function AppLayout({
  children,
  page,
  navigation,
}: {
  navigation?: boolean;
  children: ReactNode;
  page: string;
}) {
  const { i18n, t } = useTranslation();
  return (
    <div className="min-h-svh sm:py-8 flex items-center justify-center">
      <main className="sheet w-full sm:max-w-[460px] flex flex-col">
        <header className="flex justify-between items-center mb-5">
          <div className="text-[30px] font-black tracking-[-.06em] leading-none relative">
            wishwish
            <span aria-hidden className="absolute -right-6 -top-1 text-cherry text-2xl rotate-12">
              <BrandAccent />
            </span>
          </div>
          <Dropdown
            compact
            label={t('language')}
            icon={<Globe2 size={16} />}
            value={i18n.language}
            onChange={changeLanguage}
            options={[
              { value: 'ru', label: t('ru'), short: 'RU' },
              { value: 'en', label: t('en'), short: 'EN' },
            ]}
          />
        </header>
        <motion.section
          key={page}
          className={`w-full py-3 text-center ${page === 'lists' || page === 'friends' ? '' : 'my-auto'}`}
          style={navigation ? { paddingBottom: 'calc(90px + var(--bottom-inset))' } : undefined}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          {children}
        </motion.section>
      </main>
    </div>
  );
}
