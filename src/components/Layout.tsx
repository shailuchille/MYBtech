import type { ReactNode } from 'react';
import { formatDate, todayISO } from '../lib/utils';
import type { PageKey } from '../types';
import { MobileMenuButton, NAV_ITEMS, Sidebar } from './Sidebar';

interface LayoutProps {
  page: PageKey;
  children: ReactNode;
  sidebarOpen: boolean;
  onNavigate: (page: PageKey) => void;
  onOpenSidebar: () => void;
  onCloseSidebar: () => void;
  onClearAll: () => void;
}

export function Layout({
  page,
  children,
  sidebarOpen,
  onNavigate,
  onOpenSidebar,
  onCloseSidebar,
  onClearAll,
}: LayoutProps) {
  const current = NAV_ITEMS.find((item) => item.key === page) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        active={page}
        open={sidebarOpen}
        onNavigate={onNavigate}
        onClose={onCloseSidebar}
        onClearAll={onClearAll}
      />
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <MobileMenuButton onClick={onOpenSidebar} />
              <div className="min-w-0">
                <h1 className="truncate text-base font-semibold text-slate-900">{current.label}</h1>
                <p className="truncate text-xs text-slate-500">{current.description}</p>
              </div>
            </div>
            <div className="hidden shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 sm:block">
              {formatDate(todayISO(), { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
