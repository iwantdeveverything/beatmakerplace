import {
  StoreSettings,
  sanitizeWhatsAppPhone,
  validateStoreSettings,
} from '../domain/store-settings.entity';
import { StoreSettingsRepository } from '../domain/store-settings.repository';

export class StoreSettingsUseCases {
  constructor(private readonly repository: StoreSettingsRepository) {}

  async getStoreSettings(): Promise<StoreSettings> {
    return this.repository.getSettings();
  }

  async updateStoreSettings(nextSettings: StoreSettings): Promise<StoreSettings> {
    const normalized: StoreSettings = {
      ...nextSettings,
      id: 'store',
      brandName: nextSettings.brandName.trim(),
      producerName: nextSettings.producerName.trim(),
      tagline: nextSettings.tagline?.trim() || 'Official Producer Store',
      heroBadgeText:
        nextSettings.heroBadgeText?.trim() ||
        'Catálogo oficial · Licencias directas sin comisiones ocultas',
      heroTitle: nextSettings.heroTitle.trim(),
      heroSubtitle: nextSettings.heroSubtitle.trim(),
      whatsAppPhone: sanitizeWhatsAppPhone(nextSettings.whatsAppPhone),
      currencySymbol: nextSettings.currencySymbol.trim() || '$',
      currencyCode: nextSettings.currencyCode?.trim() || 'USD',
      gtmContainerId: (nextSettings.gtmContainerId || '').trim().toUpperCase(),
      cookieBannerEnabled: nextSettings.cookieBannerEnabled !== false,
      updatedAt: new Date().toISOString(),
    };

    const validation = validateStoreSettings(normalized);
    if (!validation.valid) {
      throw new Error(validation.error || 'Configuración de tienda inválida.');
    }

    await this.repository.saveSettings(normalized);
    return normalized;
  }
}
