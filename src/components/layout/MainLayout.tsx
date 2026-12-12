import { Outlet } from 'react-router-dom';
import { useState } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import { useStore } from '../../context/StoreContext';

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
      <div className="min-h-screen bg-bg flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-lg">
          <h2 className="text-lg font-bold text-fg text-center">انتخاب مغازه</h2>
          <p className="mt-2 text-sm text-muted text-center">
            برای ادامه، مغازه‌ای که می‌خواهید در آن فعالیت کنید را انتخاب کنید.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            {stores.map((store) => (
              <button
                key={store.id}
                onClick={() => selectStore(store)}
                className="rounded-xl border border-border bg-surface2 px-4 py-3 text-right text-sm font-semibold text-fg transition hover:bg-primary/10"
              >
                {store.name}
                {store.code ? (
                  <span className="block text-xs text-muted">{store.code}</span>
                ) : null}
              </button>
            ))}
            {stores.length === 0 ? (
              <p className="text-sm text-muted text-center">هیچ مغازه‌ای یافت نشد.</p>
            ) : null}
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
