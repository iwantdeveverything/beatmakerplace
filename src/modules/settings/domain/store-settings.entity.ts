import { Beat } from '../../beats/domain/beat.entity';
import { validateGtmContainerId } from '../../compliance/domain/cookie-consent.entity';

export const BUILTIN_LICENSE_TIER_IDS = [
  'mp3',
  'wav',
  'stems',
  'exclusive',
] as const;

export type BuiltinLicenseTierId = (typeof BUILTIN_LICENSE_TIER_IDS)[number];

export type LicenseTierId = string;

export interface LicenseTierTemplate {
  id: LicenseTierId;
  name: string;
  tagline: string;
  defaultPrice: number;
  format: string;
  streamLimit: string;
  features: string[];
  isPopular?: boolean;
}

export interface SocialLinks {
  instagram?: string;
  youtube?: string;
  spotify?: string;
  tiktok?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface StoreSettings {
  id: 'store';
  brandName: string;
  producerName: string;
  tagline?: string;
  heroBadgeText?: string;
  heroTitle: string;
  heroSubtitle: string;
  whatsAppPhone: string;
  currencySymbol: string;
  currencyCode?: string;
  socialLinks?: SocialLinks;
  licenseTiers: LicenseTierTemplate[];
  faqItems?: FaqItem[];
  gtmContainerId?: string;
  cookieBannerEnabled?: boolean;
  updatedAt?: string;
}

export interface ResolvedBeatLicense {
  id: LicenseTierId;
  name: string;
  tagline: string;
  price: number;
  format: string;
  streamLimit: string;
  features: string[];
  isPopular?: boolean;
}

export const DEFAULT_LICENSE_TIERS: LicenseTierTemplate[] = [
  {
    id: 'mp3',
    name: 'Licencia Básica (MP3)',
    tagline: 'Ideal para demos, mixtapes y lanzamientos independientes',
    defaultPrice: 29.99,
    format: 'MP3 320kbps sin tags',
    streamLimit: 'Hasta 10,000 reproducciones',
    features: [
      'Archivo MP3 320kbps sin marcas de voz',
      'Hasta 10,000 streams en Spotify / Apple Music',
      '1 video musical monetizado en YouTube',
      'Entrega inmediata vía WhatsApp / Drive',
    ],
    isPopular: false,
  },
  {
    id: 'wav',
    name: 'Licencia Studio (WAV Master)',
    tagline: 'Calidad de estudio sin compresión para lanzamientos comerciales',
    defaultPrice: 49.99,
    format: 'WAV 24-bit + MP3 320kbps',
    streamLimit: 'Hasta 100,000 reproducciones',
    features: [
      'Master WAV 24-bit sin comprimir + MP3',
      'Hasta 100,000 streams monetizados',
      'Distribución comercial en todas las plataformas',
      'Shows en vivo y radio local incluidos',
    ],
    isPopular: true,
  },
  {
    id: 'stems',
    name: 'Licencia Pro (Trackout Stems)',
    tagline: 'Control total de mezcla para tu ingeniero de sonido',
    defaultPrice: 99.99,
    format: 'Stems WAV separados + Master WAV',
    streamLimit: 'Streams ilimitados',
    features: [
      'Pistas individuales (Stems WAV) de cada instrumento',
      'Master WAV 24-bit + MP3 sin marcas',
      'Reproducciones y ventas digitales ilimitadas',
      'Prioridad de soporte y ajustes de estructura',
    ],
    isPopular: false,
  },
  {
    id: 'exclusive',
    name: 'Derechos Exclusivos',
    tagline: 'El beat se retira del catálogo y pasa a ser exclusivamente tuyo',
    defaultPrice: 249.99,
    format: 'Full Trackout Stems + Contrato Exclusivo',
    streamLimit: 'Explotación comercial ilimitada',
    features: [
      'Retiro inmediato del beat de la tienda pública',
      'Todos los Stems WAV + Master WAV 24-bit',
      'Contrato de cesión de derechos exclusivos',
      'Explotación global ilimitada en todo medio',
    ],
    isPopular: false,
  },
];

export const DEFAULT_FAQ_ITEMS: FaqItem[] = [
  {
    question: '¿Cómo recibo los archivos después de elegir mi licencia?',
    answer:
      'Al seleccionar tu licencia se abre un chat directo por WhatsApp con el productor con los datos exactos del instrumental y el plan elegido. Acuerdas tu método de pago directo (transferencia, tarjeta, PayPal o cripto) y recibes el enlace con tus archivos WAV o Stems junto con tu contrato.',
  },
  {
    question: '¿Qué diferencia hay entre WAV Master y Trackout Stems?',
    answer:
      'La licencia WAV Master incluye la pista instrumental estéreo en alta calidad lista para grabar voces encima. La licencia Trackout Stems entrega cada pista por separado (808, batería, bajo y melodías) para que tu ingeniero mezcle el tema a medida.',
  },
  {
    question: '¿Qué sucede si adquiero los Derechos Exclusivos?',
    answer:
      'El instrumental se marca como vendido y se retira de la tienda pública de inmediato. Recibes todos los stems completos, el master WAV y el contrato de cesión exclusiva.',
  },
];

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  id: 'store',
  brandName: 'BeatMakerPlace',
  producerName: 'BeatMaker',
  tagline: 'Estudio Oficial de Instrumentales',
  heroBadgeText: 'Catálogo oficial de estudio · Entrega directa sin comisiones',
  heroTitle: 'Encuentra el sonido definitivo para tu próximo lanzamiento',
  heroSubtitle:
    'Escucha cada instrumental en tiempo real, compara licencias MP3, WAV, Trackout Stems o Exclusivas y cierra tu compra directamente con el productor por WhatsApp.',
  whatsAppPhone: '521234567890',
  currencySymbol: '$',
  currencyCode: 'USD',
  socialLinks: {
    instagram: 'https://instagram.com',
    youtube: 'https://youtube.com',
  },
  licenseTiers: DEFAULT_LICENSE_TIERS,
  faqItems: DEFAULT_FAQ_ITEMS,
  gtmContainerId: '',
  cookieBannerEnabled: true,
  updatedAt: '2026-12-25T00:00:00Z',
};

export function sanitizeWhatsAppPhone(phone: string): string {
  return (phone || '').replace(/\D/g, '');
}

/**
 * Accepts empty/whitespace values or valid absolute URLs using http: or https: only.
 */
export function isSafeHttpUrl(value: string | undefined | null): boolean {
  if (!value || value.trim().length === 0) {
    return true;
  }

  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateStoreSettings(
  settings: Partial<StoreSettings>
): { valid: boolean; error?: string } {
  if (!settings.brandName || settings.brandName.trim().length === 0) {
    return { valid: false, error: 'El nombre de la marca o tienda es obligatorio.' };
  }
  if (settings.brandName.trim().length > 100) {
    return { valid: false, error: 'El nombre de la marca no puede exceder 100 caracteres.' };
  }
  if (!settings.producerName || settings.producerName.trim().length === 0) {
    return { valid: false, error: 'El nombre artístico del productor es obligatorio.' };
  }
  const cleanPhone = sanitizeWhatsAppPhone(settings.whatsAppPhone || '');
  if (cleanPhone.length < 6 || cleanPhone.length > 25) {
    return {
      valid: false,
      error: 'Ingresa un número de WhatsApp válido con código de país (mínimo 6 dígitos).',
    };
  }
  if (!settings.heroTitle || settings.heroTitle.trim().length === 0) {
    return { valid: false, error: 'El título principal de portada es obligatorio.' };
  }
  if (!settings.heroSubtitle || settings.heroSubtitle.trim().length === 0) {
    return { valid: false, error: 'El subtítulo de portada es obligatorio.' };
  }
  if (!settings.currencySymbol || settings.currencySymbol.trim().length === 0) {
    return { valid: false, error: 'El símbolo de moneda es obligatorio.' };
  }
  if (settings.socialLinks) {
    const socialValues = [
      settings.socialLinks.instagram,
      settings.socialLinks.youtube,
      settings.socialLinks.spotify,
      settings.socialLinks.tiktok,
    ];
    if (socialValues.some((url) => !isSafeHttpUrl(url))) {
      return {
        valid: false,
        error: 'Los enlaces de redes sociales deben ser URLs válidas con http:// o https://.',
      };
    }
  }
  if (!validateGtmContainerId(settings.gtmContainerId)) {
    return {
      valid: false,
      error: 'El ID de Google Tag Manager debe tener el formato GTM-XXXXXXX (4 a 12 caracteres alfanuméricos).',
    };
  }
  if (!Array.isArray(settings.licenseTiers) || settings.licenseTiers.length === 0) {
    return { valid: false, error: 'Debe existir al menos un nivel de licencia configurado.' };
  }

  return { valid: true };
}

/**
 * Resolves the concrete license options and prices for a given beat using the store's license templates.
 */
export function resolveBeatLicenseOptions(
  beat: Beat,
  settings: StoreSettings = DEFAULT_STORE_SETTINGS
): ResolvedBeatLicense[] {
  const tiers =
    settings.licenseTiers && settings.licenseTiers.length > 0
      ? settings.licenseTiers
      : DEFAULT_LICENSE_TIERS;

  return tiers.map((tier) => {
    let price = tier.defaultPrice;
    if (tier.id === 'mp3') {
      price = beat.priceStandard ?? tier.defaultPrice;
    } else if (tier.id === 'wav') {
      price = beat.priceWav ?? tier.defaultPrice;
    } else if (tier.id === 'stems') {
      price = beat.priceStems ?? tier.defaultPrice;
    } else if (tier.id === 'exclusive') {
      price = beat.priceExclusive ?? tier.defaultPrice;
    }

    return {
      id: tier.id,
      name: tier.name,
      tagline: tier.tagline,
      price,
      format: tier.format,
      streamLimit: tier.streamLimit,
      features: tier.features,
      isPopular: tier.isPopular,
    };
  });
}
