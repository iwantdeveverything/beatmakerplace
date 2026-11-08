import {
  DEFAULT_STORE_SETTINGS,
  StoreSettings,
} from '../domain/store-settings.entity';
import { StoreSettingsRepository } from '../domain/store-settings.repository';

const STORAGE_KEY = 'beatmakerplace_store_settings_v1';
const LEGACY_WHATSAPP_KEY = 'beatmakerplace_whatsapp';

export class LocalStoreSettingsRepository implements StoreSettingsRepository {
  async getSettings(): Promise<StoreSettings> {
    if (typeof window === 'undefined') {
      return DEFAULT_STORE_SETTINGS;
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoreSettings>;
        return {
          ...DEFAULT_STORE_SETTINGS,
          ...parsed,
          id: 'store',
          licenseTiers:
            parsed.licenseTiers && parsed.licenseTiers.length > 0
              ? parsed.licenseTiers
              : DEFAULT_STORE_SETTINGS.licenseTiers,
        };
      }

      // Migrate legacy WhatsApp key if present
      const legacyPhone = localStorage.getItem(LEGACY_WHATSAPP_KEY);
      const initial: StoreSettings = {
        ...DEFAULT_STORE_SETTINGS,
        whatsAppPhone: legacyPhone || DEFAULT_STORE_SETTINGS.whatsAppPhone,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    } catch (error) {
      console.error('Error reading store settings from localStorage:', error);
      return DEFAULT_STORE_SETTINGS;
    }
  }

  async saveSettings(settings: StoreSettings): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      localStorage.setItem(LEGACY_WHATSAPP_KEY, settings.whatsAppPhone);
    } catch (error) {
      console.error('Error writing store settings to localStorage:', error);
    }
  }
}
