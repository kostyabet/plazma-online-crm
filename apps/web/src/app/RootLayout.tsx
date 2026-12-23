import { Outlet } from 'react-router-dom';
import { AppHeader } from '@/widgets/app-header/AppHeader';

export function RootLayout() {
  return (
    <div className="min-h-full">
      <AppHeader />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
