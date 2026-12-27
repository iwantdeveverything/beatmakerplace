import type { Beat } from '../../beats/domain/beat.entity';
import type {
  LicenseTierTemplate,
  StoreSettings,
} from '../../settings/domain/store-settings.entity';
import { sanitizeWhatsAppPhone } from '../../settings/domain/store-settings.entity';

export type AdminSectionId =
  | 'overview'
  | 'catalog'
  | 'licenses'
  | 'store'
  | 'analytics';

export type BeatStatusFilter = 'all' | 'available' | 'featured' | 'sold';

export type BeatSortOption =
  | 'newest'
  | 'title'
  | 'bpm_asc'
  | 'bpm_desc'
  | 'price_asc'
  | 'price_desc';

export interface BeatFilterCriteria {
  query: string;
  genre: string;
  status: BeatStatusFilter;
  sortBy: BeatSortOption;
}

export interface GenreBreakdownItem {
  genre: string;
  count: number;
  percentage: number;
}

export interface StoreSetupChecklistItem {
  id: string;
  label: string;
  description: string;
  done: boolean;
  targetSection: AdminSectionId;
}

export interface CatalogMetrics {
  totalBeats: number;
  availableCount: number;
  featuredCount: number;
  soldCount: number;
  minStandardPrice: number | null;
  maxExclusivePrice: number | null;
  recommendedTierName: string | null;
  genreBreakdown: GenreBreakdownItem[];
  setupChecklist: StoreSetupChecklistItem[];
}

export const MUSICAL_KEYS = [
  'C Minor',
  'C Major',
  'C# Minor',
  'C# Major',
  'D Minor',
  'D Major',
  'D# Minor',
  'D# Major',
  'E Minor',
  'E Major',
  'F Minor',
  'F Major',
  'F# Minor',
  'F# Major',
  'G Minor',
  'G Major',
  'G# Minor',
  'G# Major',
  'A Minor',
  'A Major',
  'A# Minor',
  'A# Major',
  'B Minor',
  'B Major',
] as const;

export const BEAT_GENRES = [
  'Trap',
  'Boom Bap',
  'Drill',
  'R&B',
  'Synthwave',
  'Reggaeton',
  'Afrobeat',
  'Lo-Fi',
  'Pop',
] as const;

export const CURRENCY_PRESETS = [
  { code: 'USD', symbol: '$', label: 'Dólar (USD)' },
  { code: 'MXN', symbol: '$', label: 'Peso Mexicano (MXN)' },
  { code: 'ARS', symbol: '$', label: 'Peso Argentino (ARS)' },
  { code: 'EUR', symbol: '€', label: 'Euro (EUR)' },
  { code: 'COP', symbol: '$', label: 'Peso Colombiano (COP)' },
  { code: 'CLP', symbol: '$', label: 'Peso Chileno (CLP)' },
] as const;

export const LICENSE_FORMAT_PRESETS = [
  'MP3 320kbps sin marcas',
  'WAV 24-bit + MP3 320kbps',
  'Stems WAV separados + Master WAV',
  'Full Trackout Stems + Contrato Exclusivo',
] as const;

export const STREAM_LIMIT_PRESETS = [
  'Hasta 10,000 reproducciones',
  'Hasta 100,000 reproducciones',
  'Hasta 500,000 reproducciones',
  'Streams ilimitados',
  'Explotación comercial ilimitada',
] as const;

const DEFAULT_WHATSAPP_PLACEHOLDER = '521234567890';

/**
 * Filters and sorts catalog beats without mutating the source array.
 */
export function filterAndSortBeats(
  beats: Beat[],
  criteria: BeatFilterCriteria
): Beat[] {
  const normalizedQuery = criteria.query.trim().toLowerCase();
  const normalizedGenre = criteria.genre.trim().toLowerCase();

  const filtered = beats.filter((beat) => {
    if (criteria.status === 'available' && beat.isAvailable === false) {
      return false;
    }
    if (criteria.status === 'featured' && !beat.isFeatured) {
      return false;
    }
    if (criteria.status === 'sold' && beat.isAvailable !== false) {
      return false;
    }

    if (
      normalizedGenre &&
      normalizedGenre !== 'all' &&
      beat.genre.toLowerCase() !== normalizedGenre
    ) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      beat.title,
      beat.producer,
      beat.genre,
      beat.musicalKey,
      ...beat.tags,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  const sorted = [...filtered];

  sorted.sort((a, b) => {
    switch (criteria.sortBy) {
      case 'title':
        return a.title.localeCompare(b.title, 'es', { sensitivity: 'base' });
      case 'bpm_asc':
        return a.bpm - b.bpm;
      case 'bpm_desc':
        return b.bpm - a.bpm;
      case 'price_asc':
        return a.priceStandard - b.priceStandard;
      case 'price_desc':
        return b.priceStandard - a.priceStandard;
      case 'newest':
      default: {
        const timeA = Date.parse(a.createdAt || '') || 0;
        const timeB = Date.parse(b.createdAt || '') || 0;
        return timeB - timeA;
      }
    }
  });

  return sorted;
}

/**
 * Computes summary KPIs, genre distribution, and store readiness checklist.
 */
export function computeCatalogMetrics(
  beats: Beat[],
  settings: StoreSettings
): CatalogMetrics {
  const totalBeats = beats.length;
  let availableCount = 0;
  let featuredCount = 0;
  let soldCount = 0;
  let minStandardPrice: number | null = null;
  let maxExclusivePrice: number | null = null;

  const genreCounts = new Map<string, number>();

  for (const beat of beats) {
    if (beat.isAvailable === false) {
      soldCount += 1;
    } else {
      availableCount += 1;
    }

    if (beat.isFeatured) {
      featuredCount += 1;
    }

    if (
      typeof beat.priceStandard === 'number' &&
      !Number.isNaN(beat.priceStandard)
    ) {
      minStandardPrice =
        minStandardPrice === null
          ? beat.priceStandard
          : Math.min(minStandardPrice, beat.priceStandard);
    }

    const exclusiveCandidate = beat.priceExclusive;
    if (
      typeof exclusiveCandidate === 'number' &&
      !Number.isNaN(exclusiveCandidate)
    ) {
      maxExclusivePrice =
        maxExclusivePrice === null
          ? exclusiveCandidate
          : Math.max(maxExclusivePrice, exclusiveCandidate);
    }

    const genreKey = beat.genre.trim() || 'Sin género';
    genreCounts.set(genreKey, (genreCounts.get(genreKey) ?? 0) + 1);
  }

  const genreBreakdown: GenreBreakdownItem[] = Array.from(genreCounts.entries())
    .map(([genre, count]) => ({
      genre,
      count,
      percentage: totalBeats > 0 ? Math.round((count / totalBeats) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count || a.genre.localeCompare(b.genre, 'es'));

  const recommendedTier =
    settings.licenseTiers.find((tier) => tier.isPopular) ?? null;

  const cleanPhone = sanitizeWhatsAppPhone(settings.whatsAppPhone);
  const hasRealWhatsApp =
    cleanPhone.length >= 8 && cleanPhone !== DEFAULT_WHATSAPP_PLACEHOLDER;

  const hasBrandAndHero =
    settings.brandName.trim().length > 0 &&
    settings.producerName.trim().length > 0 &&
    settings.heroTitle.trim().length > 0 &&
    settings.heroSubtitle.trim().length > 0;

  const setupChecklist: StoreSetupChecklistItem[] = [
    {
      id: 'whatsapp',
      label: 'Número de WhatsApp real configurado',
      description: hasRealWhatsApp
        ? `Conectado a +${cleanPhone} para cierres directos.`
        : 'Actualiza el número de ejemplo para recibir pedidos de clientes.',
      done: hasRealWhatsApp,
      targetSection: 'store',
    },
    {
      id: 'brand',
      label: 'Identidad y portada completadas',
      description: hasBrandAndHero
        ? `Tienda activa bajo "${settings.brandName}".`
        : 'Completa nombre de marca, productor y textos principales.',
      done: hasBrandAndHero,
      targetSection: 'store',
    },
    {
      id: 'available_beat',
      label: 'Al menos 1 beat disponible',
      description:
        availableCount > 0
          ? `${availableCount} instrumental${availableCount === 1 ? '' : 'es'} listo${availableCount === 1 ? '' : 's'} para la venta.`
          : 'Publica un beat disponible para que los artistas puedan comprar.',
      done: availableCount >= 1,
      targetSection: 'catalog',
    },
    {
      id: 'featured_beat',
      label: 'Al menos 1 beat destacado en portada',
      description:
        featuredCount > 0
          ? `${featuredCount} beat${featuredCount === 1 ? '' : 's'} resaltado${featuredCount === 1 ? '' : 's'} en la tienda.`
          : 'Marca tu mejor instrumental como destacado para guiar la escucha.',
      done: featuredCount >= 1,
      targetSection: 'catalog',
    },
    {
      id: 'licenses',
      label: 'Al menos 2 planes de licencia activos',
      description:
        settings.licenseTiers.length >= 2
          ? `${settings.licenseTiers.length} planes configurados para comparar en el carrito.`
          : 'Ofrece al menos dos opciones (por ejemplo MP3 y WAV) para convertir mejor.',
      done: settings.licenseTiers.length >= 2,
      targetSection: 'licenses',
    },
  ];

  return {
    totalBeats,
    availableCount,
    featuredCount,
    soldCount,
    minStandardPrice,
    maxExclusivePrice,
    recommendedTierName: recommendedTier?.name ?? null,
    genreBreakdown,
    setupChecklist,
  };
}

/**
 * Derives default 4-tier prices for a new beat from the store's license templates.
 */
export function getDefaultBeatPrices(settings: StoreSettings): {
  priceStandard: number;
  priceWav: number;
  priceStems: number;
  priceExclusive: number;
} {
  const findTierPrice = (id: string, fallback: number): number => {
    const match = settings.licenseTiers.find((tier) => tier.id === id);
    if (
      match &&
      typeof match.defaultPrice === 'number' &&
      !Number.isNaN(match.defaultPrice) &&
      match.defaultPrice >= 0
    ) {
      return match.defaultPrice;
    }
    return fallback;
  };

  return {
    priceStandard: findTierPrice('mp3', 29.99),
    priceWav: findTierPrice('wav', 49.99),
    priceStems: findTierPrice('stems', 99.99),
    priceExclusive: findTierPrice('exclusive', 249.99),
  };
}

function generateUniqueTierId(
  existingTiers: LicenseTierTemplate[],
  prefix = 'custom'
): string {
  const existingIds = new Set(existingTiers.map((tier) => tier.id));
  let counter = existingTiers.length + 1;
  const baseStamp = Date.now().toString(36).slice(-4);
  let candidate = `${prefix}-${baseStamp}-${counter}`;

  while (existingIds.has(candidate)) {
    counter += 1;
    candidate = `${prefix}-${baseStamp}-${counter}`;
  }

  return candidate;
}

/**
 * Builds a clean new license tier template with a unique identifier.
 */
export function createEmptyLicenseTier(
  existingTiers: LicenseTierTemplate[]
): LicenseTierTemplate {
  return {
    id: generateUniqueTierId(existingTiers),
    name: 'Nueva Licencia',
    tagline: 'Describe el alcance ideal para este nivel de licencia',
    defaultPrice: 79.99,
    format: 'WAV 24-bit + MP3 320kbps',
    streamLimit: 'Hasta 250,000 reproducciones',
    features: [
      'Archivo WAV 24-bit sin marcas de voz',
      'Uso comercial en plataformas digitales',
    ],
    isPopular: false,
  };
}

/**
 * Duplicates an existing license tier with a unique id and non-popular default.
 */
export function duplicateLicenseTier(
  tier: LicenseTierTemplate,
  existingTiers: LicenseTierTemplate[]
): LicenseTierTemplate {
  return {
    ...tier,
    id: generateUniqueTierId(existingTiers),
    name: `${tier.name} (Copia)`,
    features: [...tier.features],
    isPopular: false,
  };
}

/**
 * Reorders an array immutably; returns a shallow copy if indices are invalid.
 */
export function reorderList<T>(
  items: T[],
  fromIndex: number,
  toIndex: number
): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return [...items];
  }

  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

function normalizeStoreSettingsForComparison(a: StoreSettings) {
  return {
    brandName: a.brandName,
    producerName: a.producerName,
    tagline: a.tagline ?? '',
    heroBadgeText: a.heroBadgeText ?? '',
    heroTitle: a.heroTitle,
    heroSubtitle: a.heroSubtitle,
    whatsAppPhone: a.whatsAppPhone,
    currencySymbol: a.currencySymbol,
    currencyCode: a.currencyCode ?? 'USD',
    socialLinks: {
      instagram: a.socialLinks?.instagram ?? '',
      youtube: a.socialLinks?.youtube ?? '',
      spotify: a.socialLinks?.spotify ?? '',
      tiktok: a.socialLinks?.tiktok ?? '',
    },
    licenseTiers: a.licenseTiers.map((tier) => ({
      id: tier.id,
      name: tier.name,
      tagline: tier.tagline,
      defaultPrice: Number(tier.defaultPrice),
      format: tier.format,
      streamLimit: tier.streamLimit,
      features: [...tier.features],
      isPopular: Boolean(tier.isPopular),
    })),
    faqItems: (a.faqItems ?? []).map((item) => ({
      question: item.question,
      answer: item.answer,
    })),
    gtmContainerId: a.gtmContainerId ?? '',
    cookieBannerEnabled: a.cookieBannerEnabled !== false,
  };
}

/**
 * Deeply compares editable StoreSettings fields, ignoring updatedAt metadata.
 */
export function areStoreSettingsEqual(
  a: StoreSettings,
  b: StoreSettings
): boolean {
  return (
    JSON.stringify(normalizeStoreSettingsForComparison(a)) ===
    JSON.stringify(normalizeStoreSettingsForComparison(b))
  );
}
