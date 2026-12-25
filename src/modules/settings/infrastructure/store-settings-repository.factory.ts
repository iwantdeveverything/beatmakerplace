import { StoreSettingsRepository } from '../domain/store-settings.repository';
import { isSupabaseConfigured } from '../../../lib/supabase';
import { SupabaseStoreSettingsRepository } from './supabase-store-settings.repository';
import { LocalStoreSettingsRepository } from './local-store-settings.repository';

let instance: StoreSettingsRepository | null = null;

export function getStoreSettingsRepository(): StoreSettingsRepository {
  if (instance) return instance;

  if (isSupabaseConfigured) {
    instance = new SupabaseStoreSettingsRepository();
  } else {
    instance = new LocalStoreSettingsRepository();
  }

  return instance;
}
