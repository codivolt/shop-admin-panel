import { Outlet } from 'react-router-dom';
import { useState } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import { useStore } from '../../context/StoreContext';

import ThemeToggle from '../ThemeToggle';

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { loading, isSuperAdmin, selectedStore, stores, selectStore } = useStore();

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (isSuperAdmin && !selectedStore) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-bg">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-24 -top-32 h-80 w-80 rounded-full bg-[rgb(var(--primary-rgb)/0.18)] blur-3xl" />
          <div className="absolute -left-28 top-1/3 h-80 w-80 rounded-full bg-[rgb(var(--secondary-rgb)/0.16)] blur-3xl" />
          <div className="absolute -bottom-24 right-1/3 h-72 w-72 rounded-full bg-[rgb(var(--accent-rgb)/0.12)] blur-3xl" />
          <div className="brand-splash pointer-events-none absolute inset-0 opacity-80" />
        </div>

        <div className="absolute left-4 top-4 z-20 sm:left-6 sm:top-6">
          <ThemeToggle />
        </div>

        <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-md items-center justify-center px-4 py-14 sm:px-6">
          <div className="w-full overflow-hidden rounded-3xl border border-border bg-gradient-to-b from-card-from to-card-to shadow-2xl shadow-black/10 dark:shadow-black/50">
            <div className="p-6 sm:p-8">
              <div className="mb-6 flex flex-col items-center text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgb(var(--primary-rgb)/0.12)] text-primary shadow-md shadow-[rgb(var(--primary-rgb)/0.25)]">
                  <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                    <path d="M9 22V12h6v10" />
                  </svg>
                </div>
                <h2 className="font-display text-2xl tracking-tight text-fg sm:text-3xl">
                  انتخاب مغازه
                </h2>
                <p className="mt-1.5 text-sm text-muted">
                  برای ادامه، مغازه‌ای که می‌خواهید در آن فعالیت کنید را انتخاب کنید.
                </p>
              </div>

              <div className="splash-rule mb-5" />

              {stores.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-surface-2 px-4 py-8 text-center">
                  <svg className="h-10 w-10 text-muted-soft" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                    <path d="M9 22V12h6v10" />
                  </svg>
                  <p className="text-sm text-muted">هیچ مغازه‌ای یافت نشد.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {stores.map((store) => (
                    <button
                      key={store.id}
                      onClick={() => selectStore(store)}
                      className="group flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-2 px-4 py-3.5 text-right transition-all hover:border-primary/40 hover:bg-primary/5 active:scale-[0.99]"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-base tracking-tight text-fg group-hover:text-primary">
                          {store.name}
                        </p>
                        {store.code ? (
                          <span className="mt-0.5 block text-xs text-muted">{store.code}</span>
                        ) : null}
                      </div>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface text-muted transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M15 19l-7-7 7-7" />
                        </svg>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-border bg-surface-2 px-6 py-4">
              <p className="text-center text-xs text-muted">
                مغازهٔ انتخاب‌شده برای کل جلسهٔ کاری شما فعال می‌ماند.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Column */}
      <div className="md:mr-[268px] min-h-screen flex flex-col">
        <Header onOpenSidebar={() => setSidebarOpen(true)} />
        <main className="flex-1 w-full pt-2 md:pt-4 px-4 md:px-8 pb-4 md:pb-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
