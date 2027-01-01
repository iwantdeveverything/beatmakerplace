import { describe, it, expect } from 'vitest';
import { Beat } from './beat.entity';
import {
  buildBeatShareMetadata,
  buildBeatSocialShareLinks,
  getBeatPath,
  getBeatShareUrl,
  getSimilarBeats,
  getSimilarityReasons,
} from './beat-detail.domain';

const baseBeat: Beat = {
  id: 'beat-001',
  title: 'Midnight Tokyo',
  producer: 'BeatMaker',
  bpm: 140,
  musicalKey: 'C Minor',
  genre: 'Trap',
  tags: ['Dark', '808', 'Hard', 'Metro Boomin'],
  youtubeUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
  youtubeVideoId: 'jfKfPfyJRdk',
  coverUrl: 'https://img.youtube.com/vi/jfKfPfyJRdk/hqdefault.jpg',
  priceStandard: 29.99,
  priceWav: 49.99,
  priceStems: 99.99,
  priceExclusive: 199.99,
  isAvailable: true,
  isFeatured: true,
  createdAt: '2026-10-25T12:00:00Z',
};

const catalogFixture: Beat[] = [
  baseBeat,
  {
    ...baseBeat,
    id: 'beat-002',
    title: 'Neon Shadows',
    bpm: 142,
    musicalKey: 'C Minor',
    genre: 'Trap',
    tags: ['Dark', '808', 'Night'],
  },
  {
    ...baseBeat,
    id: 'beat-003',
    title: 'London Fog',
    bpm: 141,
    musicalKey: 'D Minor',
    genre: 'Drill',
    tags: ['Dark', '808', 'Aggressive'],
  },
  {
    ...baseBeat,
    id: 'beat-004',
    title: 'Half Time Wave',
    bpm: 70,
    musicalKey: 'G Minor',
    genre: 'Trap',
    tags: ['Melodic', '808'],
  },
  {
    ...baseBeat,
    id: 'beat-005',
    title: 'Boom Bap Tape',
    bpm: 88,
    musicalKey: 'F# Minor',
    genre: 'Boom Bap',
    tags: ['Vinyl', 'Chill'],
  },
  {
    ...baseBeat,
    id: 'beat-006',
    title: 'Sold Out Track',
    bpm: 140,
    musicalKey: 'C Minor',
    genre: 'Trap',
    tags: ['Dark', '808', 'Hard'],
    isAvailable: false,
  },
];

describe('Beat Detail Domain Helpers', () => {
  describe('getBeatPath and getBeatShareUrl', () => {
    it('encodes beat ID in relative route path', () => {
      expect(getBeatPath('beat-001')).toBe('/beats/beat-001');
      expect(getBeatPath('beat 001/alpha')).toBe('/beats/beat%20001%2Falpha');
    });

    it('normalizes trailing slashes on baseOrigin and falls back to relative path', () => {
      expect(getBeatShareUrl('beat-001', 'https://store.example.com/')).toBe(
        'https://store.example.com/beats/beat-001'
      );
      expect(getBeatShareUrl('beat-001', 'https://store.example.com///')).toBe(
        'https://store.example.com/beats/beat-001'
      );
      expect(getBeatShareUrl('beat-001', '')).toBe('/beats/beat-001');
      expect(getBeatShareUrl('beat-001')).toBe('/beats/beat-001');
    });
  });

  describe('buildBeatShareMetadata', () => {
    it('includes title, cover, musical key, BPM, and tags in metadata fields', () => {
      const meta = buildBeatShareMetadata(baseBeat, 'Krono Studio');

      expect(meta.pageTitle).toContain('Midnight Tokyo');
      expect(meta.pageTitle).toContain('140 BPM');
      expect(meta.pageTitle).toContain('C Minor');
      expect(meta.pageTitle).toContain('Krono Studio');

      expect(meta.ogTitle).toContain('Midnight Tokyo');
      expect(meta.ogTitle).toContain('140 BPM');
      expect(meta.ogTitle).toContain('C Minor');

      expect(meta.description).toContain('Midnight Tokyo');
      expect(meta.description).toContain('140 BPM');
      expect(meta.description).toContain('C Minor');
      expect(meta.description).toContain('Trap');
      expect(meta.description).toContain('#Dark');
      expect(meta.description).toContain('#808');

      expect(meta.imageAlt).toContain('Midnight Tokyo');
      expect(meta.imageAlt).toContain('140 BPM');
      expect(meta.imageAlt).toContain('C Minor');

      expect(meta.coverImageUrl).toBe(
        'https://img.youtube.com/vi/jfKfPfyJRdk/hqdefault.jpg'
      );
      expect(meta.keywords).toContain('Trap');
      expect(meta.keywords).toContain('Dark');
      expect(meta.keywords).toContain('140 BPM');
      expect(meta.keywords).toContain('C Minor');

      expect(meta.shareText).toContain('Midnight Tokyo');
      expect(meta.shareText).toContain('140 BPM');
      expect(meta.shareText).toContain('C Minor');
      expect(meta.shareText).toContain('#Dark');
    });

    it('falls back to YouTube thumbnail when coverUrl is omitted', () => {
      const beatWithoutCover: Beat = { ...baseBeat, coverUrl: undefined };
      const meta = buildBeatShareMetadata(beatWithoutCover, 'BeatMakerPlace');
      expect(meta.coverImageUrl).toBe(
        'https://img.youtube.com/vi/jfKfPfyJRdk/hqdefault.jpg'
      );
    });
  });

  describe('buildBeatSocialShareLinks', () => {
    it('builds properly encoded WhatsApp, Telegram, and Twitter share URLs', () => {
      const shareUrl = 'https://store.example.com/beats/beat-001';
      const links = buildBeatSocialShareLinks(baseBeat, shareUrl, 'Krono Studio');

      expect(links.shareText).toContain('Midnight Tokyo');
      expect(links.shareText).toContain('140 BPM');
      expect(links.shareText).toContain('C Minor');
      expect(links.shareText).toContain('#Dark');

      expect(links.whatsAppUrl).toContain('https://wa.me/?text=');
      expect(links.whatsAppUrl).toContain(encodeURIComponent(shareUrl));
      expect(links.whatsAppUrl).toContain(encodeURIComponent('Midnight Tokyo'));

      expect(links.telegramUrl).toContain('https://t.me/share/url?');
      expect(links.telegramUrl).toContain(encodeURIComponent(shareUrl));
      expect(links.telegramUrl).toContain(encodeURIComponent('140 BPM'));

      expect(links.twitterUrl).toContain('https://twitter.com/intent/tweet?');
      expect(links.twitterUrl).toContain(encodeURIComponent(shareUrl));
      expect(links.twitterUrl).toContain(encodeURIComponent('C Minor'));
    });
  });

  describe('getSimilarBeats', () => {
    it('excludes the target beat and unavailable beats, ranking by similarity and limiting results', () => {
      const similar = getSimilarBeats(baseBeat, catalogFixture, 3);

      expect(similar).toHaveLength(3);
      expect(similar.some((b) => b.id === baseBeat.id)).toBe(false);
      expect(similar.some((b) => b.id === 'beat-006')).toBe(false);
      expect(similar[0].id).toBe('beat-002');
      expect(similar[1].id).toBe('beat-004');
      expect(similar[2].id).toBe('beat-003');
    });

    it('returns empty array when limit is zero or catalog only contains target beat', () => {
      expect(getSimilarBeats(baseBeat, catalogFixture, 0)).toEqual([]);
      expect(getSimilarBeats(baseBeat, [baseBeat], 4)).toEqual([]);
    });
  });

  describe('getSimilarityReasons', () => {
    it('returns neutral Spanish similarity chips including genre, BPM, key, and shared tags', () => {
      const reasons = getSimilarityReasons(baseBeat, catalogFixture[1]);
      expect(reasons).toContain('Mismo género');
      expect(reasons).toContain('BPM cercano');
      expect(reasons).toContain('Tonalidad afín');
      expect(reasons.some((r) => r.startsWith('#'))).toBe(true);
    });

    it('falls back to candidate genre when no attributes match closely', () => {
      const reasons = getSimilarityReasons(baseBeat, catalogFixture[4]);
      expect(reasons).toEqual(['Boom Bap']);
    });
  });
});
