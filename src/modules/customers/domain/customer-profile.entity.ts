export type CustomerRole =
  | 'artist'
  | 'vocalist'
  | 'producer'
  | 'label'
  | 'creator';

export interface CustomerSocialLinks {
  instagram?: string;
  spotify?: string;
  youtube?: string;
  tiktok?: string;
  soundcloud?: string;
  website?: string;
}

export interface CustomerProfile {
  uid: string;
  displayName: string;
  handle: string;
  email: string;
  bio: string;
  role: CustomerRole;
  favoriteGenres: string[];
  favoriteMoods: string[];
  favoriteBeatIds: string[];
  socialLinks: CustomerSocialLinks;
  isPublicProfile: boolean;
  createdAt: string;
  updatedAt: string;
}

export const AVAILABLE_GENRES = [
  'Trap',
  'Boom Bap',
  'Drill',
  'R&B',
  'Reggaeton',
  'Synthwave',
  'Afrobeat',
] as const;

export const AVAILABLE_MOODS = [
  'Dark 808',
  'Melódico',
  'Hard / Club',
  'Lo-Fi / Chill',
  'Cinematográfico',
  'Acústico / Soul',
  'Experimental',
  'Comercial / Radio',
] as const;

export const CUSTOMER_ROLES: Array<{ id: CustomerRole; label: string }> = [
  { id: 'artist', label: 'Artista / Rapero' },
  { id: 'vocalist', label: 'Cantante / Vocalista' },
  { id: 'producer', label: 'Productor / Beatmaker' },
  { id: 'label', label: 'Sello / A&R' },
  { id: 'creator', label: 'Creador de Contenido' },
];

export function sanitizeHandle(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9_.-]/g, '')
    .slice(0, 32);

  return cleaned ? `@${cleaned}` : '@artista';
}

export function normalizeSocialUrl(
  platform: keyof CustomerSocialLinks,
  rawValue?: string
): string {
  if (!rawValue) return '';
  const trimmed = rawValue.trim();
  if (!trimmed) return '';

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  const handle = trimmed.replace(/^@+/, '').replace(/^\/+/, '');
  if (!handle) return '';

  switch (platform) {
    case 'instagram':
      return `https://instagram.com/${handle}`;
    case 'tiktok':
      return `https://tiktok.com/@${handle}`;
    case 'youtube':
      return handle.startsWith('youtube.com')
        ? `https://${handle}`
        : `https://youtube.com/@${handle}`;
    case 'spotify':
      return handle.startsWith('open.spotify.com')
        ? `https://${handle}`
        : `https://open.spotify.com/artist/${handle}`;
    case 'soundcloud':
      return `https://soundcloud.com/${handle}`;
    case 'website':
      return `https://${handle}`;
  }
}

export function createDefaultCustomerProfile(user: {
  uid: string;
  email?: string | null;
  displayName?: string | null;
}): CustomerProfile {
  const now = new Date().toISOString();
  const baseName =
    user.displayName?.trim() ||
    user.email?.split('@')[0]?.trim() ||
    'Artista Invitado';

  return {
    uid: user.uid,
    displayName: baseName.slice(0, 80),
    handle: sanitizeHandle(baseName),
    email: (user.email || '').trim().slice(0, 160),
    bio: 'Artista buscando instrumentales exclusivas y beats de estudio para próximos lanzamientos.',
    role: 'artist',
    favoriteGenres: ['Trap', 'Boom Bap'],
    favoriteMoods: ['Dark 808', 'Melódico'],
    favoriteBeatIds: [],
    socialLinks: {},
    isPublicProfile: false,
    createdAt: now,
    updatedAt: now,
  };
}

export function validateCustomerProfile(profile: CustomerProfile): void {
  if (!profile.uid || profile.uid.trim().length === 0) {
    throw new Error('Customer UID is required');
  }
  if (!profile.displayName || profile.displayName.trim().length === 0) {
    throw new Error('El nombre artístico es obligatorio');
  }
  if (profile.displayName.trim().length > 80) {
    throw new Error('El nombre artístico no puede superar los 80 caracteres');
  }
  if (profile.bio && profile.bio.length > 400) {
    throw new Error('La biografía no puede superar los 400 caracteres');
  }
  if (profile.favoriteGenres.length > 20) {
    throw new Error('Máximo 20 géneros favoritos permitidos');
  }
  if (profile.favoriteMoods.length > 20) {
    throw new Error('Máximo 20 estilos favoritos permitidos');
  }
  if (profile.favoriteBeatIds.length > 200) {
    throw new Error('Máximo 200 beats favoritos permitidos');
  }
}

export function toggleFavoriteBeatInProfile(
  profile: CustomerProfile,
  beatId: string
): { profile: CustomerProfile; isFavorite: boolean } {
  const cleanId = beatId.trim();
  const exists = profile.favoriteBeatIds.includes(cleanId);
  const nextFavorites = exists
    ? profile.favoriteBeatIds.filter((id) => id !== cleanId)
    : [...profile.favoriteBeatIds, cleanId];

  return {
    profile: {
      ...profile,
      favoriteBeatIds: nextFavorites,
      updatedAt: new Date().toISOString(),
    },
    isFavorite: !exists,
  };
}

export function toggleStringSelection(
  currentList: string[],
  item: string,
  maxItems = 20
): string[] {
  const trimmed = item.trim();
  if (!trimmed) return currentList;
  if (currentList.includes(trimmed)) {
    return currentList.filter((entry) => entry !== trimmed);
  }
  if (currentList.length >= maxItems) {
    return currentList;
  }
  return [...currentList, trimmed];
}
