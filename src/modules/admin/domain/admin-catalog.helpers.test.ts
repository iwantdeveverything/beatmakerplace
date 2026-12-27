import { describe, expect, it } from 'vitest';
import type { Beat } from '../../beats/domain/beat.entity';
import {
  DEFAULT_STORE_SETTINGS,
  type StoreSettings,
} from '../../settings/domain/store-settings.entity';
import {
  areStoreSettingsEqual,
  computeCatalogMetrics,
  createEmptyLicenseTier,
  duplicateLicenseTier,
  filterAndSortBeats,
  getDefaultBeatPrices,
  reorderList,
} from './admin-catalog.helpers';

const SAMPLE_BEATS: Beat[] = [
  {
    id: 'beat-1',
    title: 'Midnight Tokyo',
    producer: 'Krono',
    bpm: 140,
    musicalKey: 'C Minor',
    genre: 'Trap',
    tags: ['Dark', '808', 'Hard'],
    youtubeUrl: 'https://www.youtube.com/watch?v=abcdefghijk',
    youtubeVideoId: 'abcdefghijk',
    priceStandard: 29.99,
    priceWav: 49.99,
    priceStems: 99.99,
    priceExclusive: 249.99,
    isAvailable: true,
    isFeatured: true,
    createdAt: '2026-12-01T10:00:00Z',
  },
  {
    id: 'beat-2',
    title: 'Alpha Sunset',
    producer: 'Krono',
    bpm: 95,
    musicalKey: 'A Minor',
    genre: 'R&B',
    tags: ['Smooth', 'Chill'],
    youtubeUrl: 'https://www.youtube.com/watch?v=lmnopqrstuv',
    youtubeVideoId: 'lmnopqrstuv',
    priceStandard: 19.99,
    priceWav: 39.99,
    priceStems: 89.99,
    priceExclusive: 199.99,
    isAvailable: true,
    isFeatured: false,
    createdAt: '2026-12-03T10:00:00Z',
  },
  {
    id: 'beat-3',
    title: 'Velvet Drill',
    producer: 'Nova',
    bpm: 144,
    musicalKey: 'F# Minor',
    genre: 'Drill',
    tags: ['UK', 'Heavy'],
    youtubeUrl: 'https://www.youtube.com/watch?v=12345678901',
    youtubeVideoId: '12345678901',
    priceStandard: 34.99,
    priceExclusive: 349.99,
    isAvailable: false,
    isFeatured: false,
    createdAt: '2026-12-02T10:00:00Z',
  },
];

describe('filterAndSortBeats', () => {
  it('filters by query across title, producer, genre, key, and tags without mutating input', () => {
    const originalIds = SAMPLE_BEATS.map((b) => b.id);
    expect(
      filterAndSortBeats(SAMPLE_BEATS, {
        query: '808',
        genre: 'all',
        status: 'all',
        sortBy: 'newest',
      }).map((b) => b.id)
    ).toEqual(['beat-1']);

    expect(
      filterAndSortBeats(SAMPLE_BEATS, {
        query: 'nova',
        genre: 'all',
        status: 'all',
        sortBy: 'newest',
      }).map((b) => b.id)
    ).toEqual(['beat-3']);

    expect(SAMPLE_BEATS.map((b) => b.id)).toEqual(originalIds);
  });

  it('filters by status and genre', () => {
    expect(
      filterAndSortBeats(SAMPLE_BEATS, {
        query: '',
        genre: 'all',
        status: 'featured',
        sortBy: 'newest',
      }).map((b) => b.id)
    ).toEqual(['beat-1']);

    expect(
      filterAndSortBeats(SAMPLE_BEATS, {
        query: '',
        genre: 'all',
        status: 'sold',
        sortBy: 'newest',
      }).map((b) => b.id)
    ).toEqual(['beat-3']);

    expect(
      filterAndSortBeats(SAMPLE_BEATS, {
        query: '',
        genre: 'R&B',
        status: 'available',
        sortBy: 'newest',
      }).map((b) => b.id)
    ).toEqual(['beat-2']);
  });

  it('sorts deterministically by newest, title, bpm, and price', () => {
    expect(
      filterAndSortBeats(SAMPLE_BEATS, {
        query: '',
        genre: 'all',
        status: 'all',
        sortBy: 'newest',
      }).map((b) => b.id)
    ).toEqual(['beat-2', 'beat-3', 'beat-1']);

    expect(
      filterAndSortBeats(SAMPLE_BEATS, {
        query: '',
        genre: 'all',
        status: 'all',
        sortBy: 'title',
      }).map((b) => b.id)
    ).toEqual(['beat-2', 'beat-1', 'beat-3']);

    expect(
      filterAndSortBeats(SAMPLE_BEATS, {
        query: '',
        genre: 'all',
        status: 'all',
        sortBy: 'bpm_asc',
      }).map((b) => b.id)
    ).toEqual(['beat-2', 'beat-1', 'beat-3']);

    expect(
      filterAndSortBeats(SAMPLE_BEATS, {
        query: '',
        genre: 'all',
        status: 'all',
        sortBy: 'price_desc',
      }).map((b) => b.id)
    ).toEqual(['beat-3', 'beat-1', 'beat-2']);
  });
});

describe('computeCatalogMetrics', () => {
  it('computes counts, price range, genre breakdown, and setup checklist', () => {
    const customSettings: StoreSettings = {
      ...DEFAULT_STORE_SETTINGS,
      whatsAppPhone: '5491122334455',
    };

    const metrics = computeCatalogMetrics(SAMPLE_BEATS, customSettings);

    expect(metrics.totalBeats).toBe(3);
    expect(metrics.availableCount).toBe(2);
    expect(metrics.featuredCount).toBe(1);
    expect(metrics.soldCount).toBe(1);
    expect(metrics.minStandardPrice).toBe(19.99);
    expect(metrics.maxExclusivePrice).toBe(349.99);
    expect(metrics.recommendedTierName).toBe('Licencia Studio (WAV Master)');
    expect(metrics.genreBreakdown).toHaveLength(3);
    expect(metrics.setupChecklist.every((item) => item.done)).toBe(true);
  });

  it('flags default placeholder WhatsApp and empty catalog as incomplete', () => {
    const metrics = computeCatalogMetrics([], {
      ...DEFAULT_STORE_SETTINGS,
      licenseTiers: [DEFAULT_STORE_SETTINGS.licenseTiers[0]],
    });

    const checklistMap = Object.fromEntries(
      metrics.setupChecklist.map((item) => [item.id, item.done])
    );

    expect(metrics.minStandardPrice).toBeNull();
    expect(metrics.maxExclusivePrice).toBeNull();
    expect(checklistMap.whatsapp).toBe(false);
    expect(checklistMap.available_beat).toBe(false);
    expect(checklistMap.featured_beat).toBe(false);
    expect(checklistMap.licenses).toBe(false);
    expect(checklistMap.brand).toBe(true);
  });
});

describe('license tier & price helpers', () => {
  it('derives default beat prices from matching store license tiers with fallbacks', () => {
    const customSettings: StoreSettings = {
      ...DEFAULT_STORE_SETTINGS,
      licenseTiers: [
        { ...DEFAULT_STORE_SETTINGS.licenseTiers[0], defaultPrice: 35 },
        { ...DEFAULT_STORE_SETTINGS.licenseTiers[1], defaultPrice: 65 },
      ],
    };

    expect(getDefaultBeatPrices(customSettings)).toEqual({
      priceStandard: 35,
      priceWav: 65,
      priceStems: 99.99,
      priceExclusive: 249.99,
    });
  });

  it('creates unique empty and duplicated license tiers', () => {
    const empty = createEmptyLicenseTier(DEFAULT_STORE_SETTINGS.licenseTiers);
    expect(empty.id.startsWith('custom-')).toBe(true);
    expect(
      DEFAULT_STORE_SETTINGS.licenseTiers.some((t) => t.id === empty.id)
    ).toBe(false);

    const source = { ...DEFAULT_STORE_SETTINGS.licenseTiers[1], isPopular: true };
    const clone = duplicateLicenseTier(source, [
      ...DEFAULT_STORE_SETTINGS.licenseTiers,
      empty,
    ]);
    expect(clone.id).not.toBe(source.id);
    expect(clone.id).not.toBe(empty.id);
    expect(clone.name).toBe(`${source.name} (Copia)`);
    expect(clone.isPopular).toBe(false);
    expect(clone.features).not.toBe(source.features);
  });

  it('reorders arrays immutably and guards out-of-bounds indices', () => {
    const items = ['a', 'b', 'c'];
    expect(reorderList(items, 0, 2)).toEqual(['b', 'c', 'a']);
    expect(reorderList(items, 2, 0)).toEqual(['c', 'a', 'b']);
    expect(reorderList(items, -1, 1)).toEqual(['a', 'b', 'c']);
    expect(reorderList(items, 0, 99)).toEqual(['a', 'b', 'c']);
    expect(items).toEqual(['a', 'b', 'c']);
  });
});

describe('areStoreSettingsEqual', () => {
  it('ignores updatedAt differences and detects meaningful field edits', () => {
    const a: StoreSettings = {
      ...DEFAULT_STORE_SETTINGS,
      updatedAt: '2026-01-01T00:00:00Z',
    };
    const b: StoreSettings = {
      ...DEFAULT_STORE_SETTINGS,
      updatedAt: '2026-12-27T00:00:00Z',
    };

    expect(areStoreSettingsEqual(a, b)).toBe(true);
    expect(
      areStoreSettingsEqual(a, { ...b, brandName: 'Nuevo Estudio' })
    ).toBe(false);
    expect(
      areStoreSettingsEqual(a, {
        ...b,
        licenseTiers: b.licenseTiers.map((tier, idx) =>
          idx === 0 ? { ...tier, defaultPrice: 999 } : tier
        ),
      })
    ).toBe(false);
  });
});
