'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_STORE_SETTINGS,
  StoreSettings,
} from '../domain/store-settings.entity';
import { getStoreSettingsRepository } from '../infrastructure/store-settings-repository.factory';
import { StoreSettingsUseCases } from '../application/store-settings.use-cases';

interface StoreSettingsContextValue {
  settings: StoreSettings;
  loading: boolean;
  updateSettings: (next: StoreSettings) => Promise<StoreSettings>;
  refreshSettings: () => Promise<void>;
}

const StoreSettingsContext = createContext<StoreSettingsContextValue | null>(
  null
);

export function StoreSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, setSettings] = useState<StoreSettings>(
    DEFAULT_STORE_SETTINGS
  );
  const [loading, setLoading] = useState<boolean>(true);

  const useCases = useMemo(
    () => new StoreSettingsUseCases(getStoreSettingsRepository()),
    []
  );

  const refreshSettings = useCallback(async () => {
    try {
      setLoading(true);
      const loaded = await useCases.getStoreSettings();
      setSettings(loaded);
    } catch (error) {
      console.error('Failed to load store settings:', error);
    } finally {
      setLoading(false);
    }
  }, [useCases]);

  useEffect(() => {
    let active = true;
    useCases
      .getStoreSettings()
      .then((loaded) => {
        if (active) {
          setSettings(loaded);
          setLoading(false);
        }
      })
      .catch((error) => {
        console.error('Failed to load store settings:', error);
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [useCases]);

  const updateSettings = useCallback(
    async (next: StoreSettings): Promise<StoreSettings> => {
      const saved = await useCases.updateStoreSettings(next);
      setSettings(saved);
      return saved;
    },
    [useCases]
  );

  return (
    <StoreSettingsContext.Provider
      value={{
        settings,
        loading,
        updateSettings,
        refreshSettings,
      }}
    >
      {children}
    </StoreSettingsContext.Provider>
  );
}

export function useStoreSettings(): StoreSettingsContextValue {
  const context = useContext(StoreSettingsContext);
  if (!context) {
    throw new Error(
      'useStoreSettings must be used within a StoreSettingsProvider'
    );
  }
  return context;
}
