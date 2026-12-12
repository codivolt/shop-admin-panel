import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAppSelector } from '../hooks/useRedux';
import { getStores, createStore as apiCreateStore, type Store } from '../features/stores/api';

const STORE_KEY = 'rollchi_admin_store_id';

interface StoreContextValue {
  stores: Store[];
  selectedStore: Store | null;
  loading: boolean;
  isSuperAdmin: boolean;
  selectStore: (store: Store) => void;
  refreshStores: () => Promise<void>;
  createStore: (data: {
    name: string;
    code?: string;
    phone?: string;
    address?: string;
    isActive?: boolean;
  }) => Promise<Store>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAppSelector((state: any) => state.auth);
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);

  const isSuperAdmin = user?.role === 'super_admin';

  const chooseStore = useCallback(
    (list: Store[], savedId?: string | null) => {
      const preferredId = isSuperAdmin ? savedId : user?.storeId ?? savedId;
      // مدیر کل بدون انتخاب ذخیره‌شده باید خودش مغازه را انتخاب کند.
      if (isSuperAdmin && (!savedId || !list.find((s) => s.id === savedId))) {
        localStorage.removeItem(STORE_KEY);
        setSelectedStore(null);
        return;
      }
      const next =
        list.find((store) => store.id === preferredId) ??
        (!isSuperAdmin
          ? list.find((store) => store.id === user?.storeId)
          : undefined) ??
        list[0] ??
        null;

      if (next) {
        localStorage.setItem(STORE_KEY, next.id);
      } else {
        localStorage.removeItem(STORE_KEY);
      }
      setSelectedStore(next);
    },
    [isSuperAdmin, user?.storeId],
  );

  const load = useCallback(async () => {
    if (!user) {
      setStores([]);
      setSelectedStore(null);
      localStorage.removeItem(STORE_KEY);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await getStores();
      const list: Store[] = res.data ?? [];
      const savedId = localStorage.getItem(STORE_KEY);
      setStores(list);
      chooseStore(list, savedId);
    } catch {
      setStores([]);
      setSelectedStore(null);
    } finally {
      setLoading(false);
    }
  }, [chooseStore, user]);

  useEffect(() => {
    void load();
  }, [load]);

  const selectStore = (store: Store) => {
    localStorage.setItem(STORE_KEY, store.id);
    setSelectedStore(store);
  };

  const refreshStores = async () => {
    const res = await getStores();
    const list: Store[] = res.data ?? [];
    const savedId = localStorage.getItem(STORE_KEY);
    setStores(list);
    chooseStore(list, savedId);
  };

  const createStore = async (data: {
    name: string;
    code?: string;
    phone?: string;
    address?: string;
    isActive?: boolean;
  }) => {
    const res = await apiCreateStore({
      name: data.name,
      code: data.code ?? null,
      phone: data.phone ?? null,
      address: data.address ?? null,
      isActive: data.isActive ?? true,
    });
    const store = res.data;
    const listRes = await getStores();
    const list: Store[] = listRes.data ?? [];
    setStores(list);
    selectStore(store);
    return store;
  };

  return (
    <StoreContext.Provider
      value={{
        stores,
        selectedStore,
        loading,
        isSuperAdmin,
        selectStore,
        refreshStores,
        createStore,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
}