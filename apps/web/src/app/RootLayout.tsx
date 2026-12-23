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
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <Outlet />
      </main>

      {/* Кнопка демо-режима: компактный плавающий FAB слева снизу, раскрывает подпись по ховеру. */}
      <button
        type="button"
        onClick={() => setDemoOpen(true)}
        aria-label={t('demo.expand')}
        title={t('demo.title')}
        className="group fixed bottom-4 left-4 z-40 flex h-11 items-center gap-2 overflow-hidden rounded-full border border-dashed border-accent/60 bg-surface/95 pl-3.5 pr-3.5 text-xs font-semibold text-fg shadow-card backdrop-blur transition-[background-color] hover:bg-accent/15 dark:shadow-card-dark"
      >
        <BeakerIcon width={18} height={18} className="shrink-0 text-accent-fg dark:text-accent" />
        <span className="hidden max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-300 group-hover:max-w-[8rem] group-hover:opacity-100 sm:inline">
          {t('demo.title')}
        </span>
      </button>

      <DemoDrawer open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
}
