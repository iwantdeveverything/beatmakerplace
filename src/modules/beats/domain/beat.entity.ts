export interface BeatLicense {
  id: 'mp3' | 'wav' | 'stems' | 'exclusive' | 'standard' | 'premium' | 'unlimited';
  name: string;
  price: number;
  features: string[];
}

export interface Beat {
  id: string;
  title: string;
  producer: string;
  bpm: number;
  musicalKey: string;
  genre: string;
  tags: string[];
  youtubeUrl: string;
  youtubeVideoId: string;
  coverUrl?: string;
  priceStandard: number;
  priceWav?: number;
  priceStems?: number;
  priceExclusive?: number;
  isAvailable: boolean;
  isFeatured?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface WhatsAppCheckoutOptions {
  price?: number;
  currencySymbol?: string;
  brandName?: string;
  deliverables?: string;
}

/**
 * Extracts YouTube video ID from various YouTube URL formats
 * (e.g., youtu.be/xyz, youtube.com/watch?v=xyz, youtube.com/embed/xyz)
 */
export function extractYouTubeVideoId(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();

  // If already an 11-char ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  const match = trimmed.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
  );

  return match ? match[1] : null;
}

/**
 * Returns the highest resolution thumbnail available for a YouTube video
 */
export function getYouTubeThumbnail(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

/**
 * Validates Beat creation or update input fields in the domain layer
 */
export function validateBeatInput(input: {
  title: string;
  producer: string;
  bpm: number;
  youtubeVideoId: string;
  priceStandard: number;
  priceWav?: number;
  priceStems?: number;
  priceExclusive?: number;
}): { valid: boolean; error?: string } {
  if (!input.title || input.title.trim().length === 0) {
    return { valid: false, error: 'El título del beat es obligatorio.' };
  }
  if (input.title.trim().length > 160) {
    return { valid: false, error: 'El título no puede superar los 160 caracteres.' };
  }
  if (!input.producer || input.producer.trim().length === 0) {
    return { valid: false, error: 'El nombre del productor es obligatorio.' };
  }
  if (!input.youtubeVideoId || input.youtubeVideoId.trim().length === 0) {
    return { valid: false, error: 'Se requiere un video o ID válido de YouTube.' };
  }
  if (typeof input.bpm !== 'number' || Number.isNaN(input.bpm) || input.bpm < 40 || input.bpm > 300) {
    return { valid: false, error: 'El BPM debe estar entre 40 y 300.' };
  }
  if (typeof input.priceStandard !== 'number' || Number.isNaN(input.priceStandard) || input.priceStandard < 0) {
    return { valid: false, error: 'El precio base debe ser mayor o igual a 0.' };
  }
  if (
    input.priceExclusive !== undefined &&
    (typeof input.priceExclusive !== 'number' || Number.isNaN(input.priceExclusive) || input.priceExclusive < 0)
  ) {
    return { valid: false, error: 'El precio exclusivo debe ser mayor o igual a 0.' };
  }
  return { valid: true };
}

/**
 * Generates direct WhatsApp click-to-chat URL with pre-filled message
 */
export function generateWhatsAppLink(
  phoneNumber: string,
  beat: Beat,
  licenseType: string = 'Standard',
  options?: WhatsAppCheckoutOptions
): string {
  const cleanPhone = phoneNumber.replace(/\D/g, '');
  const storeLabel = options?.brandName?.trim() || 'BeatMakerPlace';
  const currency = options?.currencySymbol || '$';
  const priceSegment =
    options?.price !== undefined ? ` (${currency}${options.price.toFixed(2)})` : '';
  const deliverablesSegment = options?.deliverables
    ? ` [${options.deliverables}]`
    : '';

  const message = `¡Hola! Me interesa adquirir la licencia ${licenseType}${priceSegment}${deliverablesSegment} para el beat "${beat.title}" (${beat.bpm} BPM, ${beat.musicalKey}) que escuché en ${storeLabel}. Link: https://youtu.be/${beat.youtubeVideoId}`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
