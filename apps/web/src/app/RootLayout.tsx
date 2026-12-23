import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet } from 'react-router-dom';
import { AppHeader } from '@/widgets/app-header/AppHeader';
import { DemoDrawer } from '@/widgets/demo-panel/DemoDrawer';
import { BeakerIcon } from '@/shared/ui';

export function RootLayout() {
  const { t } = useTranslation();
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <div className="min-h-full">
      <AppHeader />
      <main className="mx-auto w-full max-w-7xl overflow-x-clip px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <Outlet />
      </main>

      {/* Кнопка демо-режима: круглый FAB слева снизу, раскрывается в пилюлю по ховеру. */}
      <button
        type="button"
        onClick={() => setDemoOpen(true)}
        aria-label={t('demo.expand')}
        title={t('demo.title')}
        className="group fixed bottom-4 left-4 z-40 flex h-12 items-center gap-0 overflow-hidden rounded-full border border-dashed border-accent/60 bg-surface/95 px-0 text-xs font-semibold text-fg shadow-card backdrop-blur transition-[background-color] hover:gap-2 hover:bg-accent/15 dark:shadow-card-dark"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center">
          <BeakerIcon width={18} height={18} className="text-accent-fg dark:text-accent" />
        </span>
        <span className="max-w-0 overflow-hidden whitespace-nowrap pr-0 opacity-0 transition-all duration-300 group-hover:max-w-[9rem] group-hover:pr-4 group-hover:opacity-100">
          {t('demo.title')}
        </span>
      </button>

      <DemoDrawer open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
}
