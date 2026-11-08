import { CustomerProfile } from '../domain/customer-profile.entity';
import { CustomerProfileRepository } from '../domain/customer-profile.repository';

const STORAGE_KEY = 'beatmakerplace_customer_profiles_v1';

const SEEDED_COMMUNITY_PROFILES: CustomerProfile[] = [
  {
    uid: 'demo-artist-nova',
    displayName: 'Nova Killa',
    handle: '@novakilla',
    email: 'nova@artist.demo',
    bio: 'Artista de Trap y Drill en Buenos Aires. Buscando 808s oscuros y melodías cinematográficas para mi próximo EP.',
    role: 'artist',
    favoriteGenres: ['Trap', 'Drill'],
    favoriteMoods: ['Dark 808', 'Hard / Club'],
    favoriteBeatIds: ['beat-1', 'beat-3'],
    socialLinks: {
      instagram: '@novakilla.music',
      spotify: 'https://open.spotify.com',
      youtube: '@novakilla',
      tiktok: '@novakilla',
    },
    isPublicProfile: true,
    createdAt: '2026-01-10T12:00:00.000Z',
    updatedAt: '2026-01-10T12:00:00.000Z',
  },
  {
    uid: 'demo-artist-valen',
    displayName: 'Valen R&B',
    handle: '@valenrnb',
    email: 'valen@artist.demo',
    bio: 'Cantante y compositora de R&B / Reggaeton melódico. Fan de las texturas cálidas y acordes con séptimas.',
    role: 'vocalist',
    favoriteGenres: ['R&B', 'Reggaeton', 'Afrobeat'],
    favoriteMoods: ['Melódico', 'Acústico / Soul'],
    favoriteBeatIds: ['beat-2', 'beat-4'],
    socialLinks: {
      instagram: '@valenrnb',
      spotify: 'https://open.spotify.com',
      tiktok: '@valenrnb',
    },
    isPublicProfile: true,
    createdAt: '2026-01-12T15:30:00.000Z',
    updatedAt: '2026-01-12T15:30:00.000Z',
  },
];

export class LocalCustomerProfileRepository implements CustomerProfileRepository {
  private readAll(): Record<string, CustomerProfile> {
    const baseMap: Record<string, CustomerProfile> = {};
    for (const seed of SEEDED_COMMUNITY_PROFILES) {
      baseMap[seed.uid] = seed;
    }

    if (typeof window === 'undefined') {
      return baseMap;
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return baseMap;
      const parsed = JSON.parse(raw) as Record<string, CustomerProfile>;
      return { ...baseMap, ...parsed };
    } catch {
      return baseMap;
    }
  }

  private writeAll(map: Record<string, CustomerProfile>): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch (err) {
      console.error('Failed to persist customer profiles locally:', err);
    }
  }

  async getByUid(uid: string): Promise<CustomerProfile | null> {
    const all = this.readAll();
    return all[uid] || null;
  }

  async save(profile: CustomerProfile): Promise<CustomerProfile> {
    const all = this.readAll();
    all[profile.uid] = profile;
    this.writeAll(all);
    return profile;
  }

  async listPublicProfiles(): Promise<CustomerProfile[]> {
    const all = this.readAll();
    return Object.values(all)
      .filter((p) => p.isPublicProfile)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
}
