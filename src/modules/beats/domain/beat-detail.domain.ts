import { Beat, getYouTubeThumbnail } from './beat.entity';

export interface BeatShareMetadata {
  pageTitle: string;
  ogTitle: string;
  description: string;
  imageAlt: string;
  coverImageUrl: string;
  keywords: string[];
  shareText: string;
}

export interface BeatSocialShareLinks {
  shareText: string;
  whatsAppUrl: string;
  telegramUrl: string;
  twitterUrl: string;
}

function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase();
}

function formatHashtags(tags: string[], maxTags: number = 5): string {
  return tags
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, maxTags)
    .map((t) => `#${t.replace(/\s+/g, '')}`)
    .join(' ');
}

function getEffectiveBpmDistance(bpmA: number, bpmB: number): number {
  const direct = Math.abs(bpmA - bpmB);
  const half = Math.abs(bpmA - bpmB * 2);
  const double = Math.abs(bpmA * 2 - bpmB);
  return Math.min(direct, half, double);
}

function extractKeyRoot(musicalKey: string): string {
  const match = musicalKey.trim().match(/^([A-Ga-g][#b]?)/);
  return match ? match[1].toUpperCase() : '';
}

function areKeysAffine(keyA: string, keyB: string): boolean {
  const a = keyA.trim().toLowerCase();
  const b = keyB.trim().toLowerCase();
  if (!a || !b) return false;
  if (a === b) return true;
  const rootA = extractKeyRoot(keyA);
  const rootB = extractKeyRoot(keyB);
  return Boolean(rootA && rootB && rootA === rootB);
}

function computeSimilarityScore(target: Beat, candidate: Beat): number {
  let score = 0;

  if (
    target.genre.trim().toLowerCase() === candidate.genre.trim().toLowerCase()
  ) {
    score += 40;
  }

  const targetTags = new Set(target.tags.map(normalizeTag).filter(Boolean));
  const sharedTagsCount = candidate.tags
    .map(normalizeTag)
    .filter((tag) => targetTags.has(tag)).length;
  score += sharedTagsCount * 15;

  if (
    target.musicalKey.trim().toLowerCase() ===
    candidate.musicalKey.trim().toLowerCase()
  ) {
    score += 20;
  } else if (areKeysAffine(target.musicalKey, candidate.musicalKey)) {
    score += 10;
  }

  const bpmDistance = getEffectiveBpmDistance(target.bpm, candidate.bpm);
  if (bpmDistance <= 5) {
    score += 20;
  } else if (bpmDistance <= 12) {
    score += 12;
  } else if (bpmDistance <= 20) {
    score += 5;
  }

  return score;
}

/**
 * Returns the canonical relative path for an individual beat page.
 */
export function getBeatPath(beatId: string): string {
  return `/beats/${encodeURIComponent(beatId)}`;
}

/**
 * Returns a fully qualified share URL when baseOrigin is provided, otherwise a relative path.
 */
export function getBeatShareUrl(beatId: string, baseOrigin?: string): string {
  const path = getBeatPath(beatId);
  const trimmedOrigin = baseOrigin?.trim().replace(/\/+$/, '');
  if (!trimmedOrigin) {
    return path;
  }
  return `${trimmedOrigin}${path}`;
}

/**
 * Builds structured Open Graph, SEO, and social share metadata containing
 * title, cover image, musical key, BPM, genre, and tags.
 */
export function buildBeatShareMetadata(
  beat: Beat,
  brandName: string = 'BeatMakerPlace'
): BeatShareMetadata {
  const cleanBrand = brandName.trim() || 'BeatMakerPlace';
  const coverImageUrl =
    beat.coverUrl?.trim() || getYouTubeThumbnail(beat.youtubeVideoId);
  const hashtags = formatHashtags(beat.tags, 5);
  const tagsSegment = hashtags ? ` · Etiquetas: ${hashtags}` : '';
  const ogTitle = `${beat.title} (${beat.bpm} BPM · ${beat.musicalKey})`;
  const pageTitle = `${ogTitle} | ${cleanBrand}`;
  const description = `Escucha "${beat.title}" prod. por ${beat.producer} en ${cleanBrand}. ${beat.bpm} BPM · Tonalidad: ${beat.musicalKey} · Género: ${beat.genre}${tagsSegment}. Reproductor completo y licencias MP3, WAV, Stems y Exclusiva.`;
  const imageAlt = `Portada de ${beat.title} — ${beat.bpm} BPM, ${beat.musicalKey}, ${beat.genre}`;
  const shareText = `Escucha "${beat.title}" (${beat.bpm} BPM · ${beat.musicalKey} · ${beat.genre})${hashtags ? ` ${hashtags}` : ''} en ${cleanBrand}`;

  const keywordSet = new Set<string>([
    beat.title,
    beat.producer,
    beat.genre,
    `${beat.bpm} BPM`,
    beat.musicalKey,
    'beat instrumental',
    'licencia de beats',
    cleanBrand,
    ...beat.tags.map((t) => t.trim()).filter(Boolean),
  ]);

  return {
    pageTitle,
    ogTitle,
    description,
    imageAlt,
    coverImageUrl,
    keywords: Array.from(keywordSet),
    shareText,
  };
}

/**
 * Generates encoded direct sharing links for WhatsApp, Telegram, and X/Twitter.
 */
export function buildBeatSocialShareLinks(
  beat: Beat,
  shareUrl: string,
  brandName: string = 'BeatMakerPlace'
): BeatSocialShareLinks {
  const { shareText } = buildBeatShareMetadata(beat, brandName);
  const fullMessage = `${shareText}\n${shareUrl}`;

  return {
    shareText,
    whatsAppUrl: `https://wa.me/?text=${encodeURIComponent(fullMessage)}`,
    telegramUrl: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`,
    twitterUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
  };
}

/**
 * Ranks and returns up to `limit` available beats similar to `targetBeat`.
 */
export function getSimilarBeats(
  targetBeat: Beat,
  catalog: Beat[],
  limit: number = 4
): Beat[] {
  if (limit <= 0) return [];

  return catalog
    .filter(
      (candidate) =>
        candidate.id !== targetBeat.id && candidate.isAvailable !== false
    )
    .map((candidate) => ({
      beat: candidate,
      score: computeSimilarityScore(targetBeat, candidate),
      bpmDiff: getEffectiveBpmDistance(targetBeat.bpm, candidate.bpm),
    }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.bpmDiff - b.bpmDiff;
    })
    .slice(0, limit)
    .map((entry) => entry.beat);
}

/**
 * Produces human-readable neutral Spanish labels explaining why a candidate beat is similar.
 */
export function getSimilarityReasons(targetBeat: Beat, candidate: Beat): string[] {
  const reasons: string[] = [];

  if (
    targetBeat.genre.trim().toLowerCase() ===
    candidate.genre.trim().toLowerCase()
  ) {
    reasons.push('Mismo género');
  }

  if (getEffectiveBpmDistance(targetBeat.bpm, candidate.bpm) <= 10) {
    reasons.push('BPM cercano');
  }

  if (areKeysAffine(targetBeat.musicalKey, candidate.musicalKey)) {
    reasons.push('Tonalidad afín');
  }

  const targetTags = new Set(targetBeat.tags.map(normalizeTag).filter(Boolean));
  for (const rawTag of candidate.tags) {
    const trimmed = rawTag.trim();
    if (trimmed && targetTags.has(trimmed.toLowerCase())) {
      reasons.push(`#${trimmed}`);
      if (reasons.length >= 4) break;
    }
  }

  if (reasons.length === 0) {
    reasons.push(candidate.genre);
  }

  return reasons.slice(0, 4);
}
