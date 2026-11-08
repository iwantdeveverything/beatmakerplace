import { Beat } from '../../beats/domain/beat.entity';

export type LicenseTierId = 'mp3' | 'wav' | 'stems' | 'exclusive';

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
      'Al hacer clic en licenciar, se abre un chat directo por WhatsApp con el productor con los datos exactos del beat y la licencia elegida. Coordinás el pago directo (transferencia, MercadoPago, PayPal o cripto) y recibís el link con los archivos WAV/Stems y el contrato al instante.',
  },
  {
    question: '¿Qué diferencia hay entre WAV Master y Trackout Stems?',
    answer:
      'La licencia WAV Master incluye la pista instrumental estéreo lista para grabar voces encima. La licencia Trackout Stems incluye cada sonido por separado (808, kick, snare, melodías) para que tu ingeniero mezcle el tema a medida.',
  },
  {
    question: '¿Qué pasa si compro los Derechos Exclusivos?',
    answer:
      'El instrumental se marca como vendido y se retira de la venta para nuevos clientes, entregándote los Stems completos y el acuerdo de exclusividad.',
  },
];

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  id: 'store',
  brandName: 'BeatMakerPlace',
  producerName: 'BeatMaker',
  tagline: 'Official Producer Store',
  heroBadgeText: 'Catálogo oficial · Licencias directas sin comisiones ocultas',
  heroTitle: 'Encontrá el sonido perfecto para tu próximo lanzamiento',
  heroSubtitle:
    'Escuchá el catálogo en tiempo real, compará licencias MP3, WAV, Trackout Stems o Exclusivas y cerrá tu instrumental directo por WhatsApp con el productor.',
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
  updatedAt: '2026-11-08T00:00:00Z',
};

export function sanitizeWhatsAppPhone(phone: string): string {
  return (phone || '').replace(/\D/g, '');
}

export function validateStoreSettings(
  settings: Partial<StoreSettings>
): { valid: boolean; error?: string } {
  if (!settings.brandName || settings.brandName.trim().length === 0) {
    return { valid: false, error: 'El nombre de la marca/tienda es obligatorio.' };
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
      error: 'Ingresá un número de WhatsApp válido con código de país (mínimo 6 dígitos).',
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
