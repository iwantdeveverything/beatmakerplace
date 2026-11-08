import { StoreSettings } from './store-settings.entity';

export interface StoreSettingsRepository {
  getSettings(): Promise<StoreSettings>;
  saveSettings(settings: StoreSettings): Promise<void>;
}
