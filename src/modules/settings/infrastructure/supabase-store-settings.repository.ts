import {
  DEFAULT_STORE_SETTINGS,
  FaqItem,
  LicenseTierTemplate,
  SocialLinks,
  StoreSettings,
} from '../domain/store-settings.entity';
import { StoreSettingsRepository } from '../domain/store-settings.repository';
import { supabase } from '../../../lib/supabase';

const TABLE_NAME = 'store_settings';
const DOCUMENT_ID = 'store';

interface StoreSettingsRow {
  id: string;
  brand_name: string;
  producer_name: string;
  tagline: string;
  hero_badge_text: string;
  hero_title: string;
  hero_subtitle: string;
  whatsapp_phone: string;
  currency_symbol: string;
  currency_code: string;
  social_links: SocialLinks | null;
  license_tiers: LicenseTierTemplate[] | null;
  faq_items: FaqItem[] | null;
  gtm_container_id: string;
  cookie_banner_enabled: boolean;
  updated_at: string;
}

function mapRowToSettings(row: StoreSettingsRow): StoreSettings {
  return {
    ...DEFAULT_STORE_SETTINGS,
    id: 'store',
    brandName: row.brand_name || DEFAULT_STORE_SETTINGS.brandName,
    producerName: row.producer_name || DEFAULT_STORE_SETTINGS.producerName,
    tagline: row.tagline ?? DEFAULT_STORE_SETTINGS.tagline,
    heroBadgeText: row.hero_badge_text ?? DEFAULT_STORE_SETTINGS.heroBadgeText,
    heroTitle: row.hero_title || DEFAULT_STORE_SETTINGS.heroTitle,
    heroSubtitle: row.hero_subtitle || DEFAULT_STORE_SETTINGS.heroSubtitle,
    whatsAppPhone: row.whatsapp_phone || DEFAULT_STORE_SETTINGS.whatsAppPhone,
    currencySymbol: row.currency_symbol || DEFAULT_STORE_SETTINGS.currencySymbol,
    currencyCode: row.currency_code || DEFAULT_STORE_SETTINGS.currencyCode,
    socialLinks: row.social_links || DEFAULT_STORE_SETTINGS.socialLinks,
    licenseTiers:
      Array.isArray(row.license_tiers) && row.license_tiers.length > 0
        ? row.license_tiers
        : DEFAULT_STORE_SETTINGS.licenseTiers,
    faqItems: Array.isArray(row.faq_items)
      ? row.faq_items
      : DEFAULT_STORE_SETTINGS.faqItems,
    gtmContainerId: row.gtm_container_id ?? '',
    cookieBannerEnabled: row.cookie_banner_enabled !== false,
    updatedAt: row.updated_at,
  };
}

function mapSettingsToRow(settings: StoreSettings): StoreSettingsRow {
  return {
    id: DOCUMENT_ID,
    brand_name: settings.brandName,
    producer_name: settings.producerName,
    tagline: settings.tagline ?? '',
    hero_badge_text: settings.heroBadgeText ?? '',
    hero_title: settings.heroTitle,
    hero_subtitle: settings.heroSubtitle,
    whatsapp_phone: settings.whatsAppPhone,
    currency_symbol: settings.currencySymbol,
    currency_code: settings.currencyCode || 'USD',
    social_links: settings.socialLinks || {},
    license_tiers: settings.licenseTiers,
    faq_items: settings.faqItems || [],
    gtm_container_id: settings.gtmContainerId ?? '',
    cookie_banner_enabled: settings.cookieBannerEnabled !== false,
    updated_at: settings.updatedAt || new Date().toISOString(),
  };
}

export class SupabaseStoreSettingsRepository implements StoreSettingsRepository {
  async getSettings(): Promise<StoreSettings> {
    if (!supabase) {
      throw new Error('Supabase is not initialized');
    }

    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .eq('id', DOCUMENT_ID)
      .maybeSingle();

    if (error) {
      console.error('Error fetching store settings from Supabase:', error);
      return DEFAULT_STORE_SETTINGS;
    }

    if (!data) {
      return DEFAULT_STORE_SETTINGS;
    }

    return mapRowToSettings(data as StoreSettingsRow);
  }

  async saveSettings(settings: StoreSettings): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase is not initialized');
    }

    const { error } = await supabase
      .from(TABLE_NAME)
      .upsert(mapSettingsToRow(settings), { onConflict: 'id' });

    if (error) {
      throw new Error(error.message);
    }
  }
}
