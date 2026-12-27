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
    const normalizedLicenseTiers = Array.isArray(nextSettings.licenseTiers)
      ? nextSettings.licenseTiers.map((tier) => ({
          ...tier,
          name: tier.name.trim(),
          tagline: tier.tagline.trim(),
          format: tier.format.trim(),
          streamLimit: tier.streamLimit.trim(),
          defaultPrice:
            typeof tier.defaultPrice === 'number' &&
            !Number.isNaN(tier.defaultPrice)
              ? Math.max(0, tier.defaultPrice)
              : 0,
          features: Array.isArray(tier.features)
            ? tier.features.map((f) => f.trim()).filter(Boolean)
            : [],
          isPopular: Boolean(tier.isPopular),
        }))
      : [];

    const normalizedSocialLinks = nextSettings.socialLinks
      ? {
          instagram: nextSettings.socialLinks.instagram?.trim() || undefined,
          youtube: nextSettings.socialLinks.youtube?.trim() || undefined,
          spotify: nextSettings.socialLinks.spotify?.trim() || undefined,
          tiktok: nextSettings.socialLinks.tiktok?.trim() || undefined,
        }
      : undefined;

    const normalizedFaqItems = Array.isArray(nextSettings.faqItems)
      ? nextSettings.faqItems
          .map((item) => ({
            question: item.question.trim(),
            answer: item.answer.trim(),
          }))
          .filter((item) => item.question.length > 0 || item.answer.length > 0)
      : [];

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
      socialLinks: normalizedSocialLinks,
      licenseTiers: normalizedLicenseTiers,
      faqItems: normalizedFaqItems,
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
