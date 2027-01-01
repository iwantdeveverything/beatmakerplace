import { describe, it, expect, vi } from 'vitest';
import { Beat } from '../domain/beat.entity';
import { BeatRepository } from '../domain/beat.repository';
import { BeatCatalogUseCases } from './beats.use-cases';

const sampleBeats: Beat[] = [
  {
    id: 'beat-1',
    title: 'Midnight Tokyo',
    producer: 'BeatMaker',
    bpm: 140,
    musicalKey: 'C Minor',
    genre: 'Trap',
    tags: ['Dark', '808'],
    youtubeUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
    youtubeVideoId: 'jfKfPfyJRdk',
    priceStandard: 29.99,
    priceExclusive: 199.99,
    isAvailable: true,
    createdAt: '2026-10-25T12:00:00Z',
  },
  {
    id: 'beat-2',
    title: 'Tokyo Drift',
    producer: 'BeatMaker',
    bpm: 142,
    musicalKey: 'C Minor',
    genre: 'Trap',
    tags: ['Dark', '808'],
    youtubeUrl: 'https://www.youtube.com/watch?v=5qap5aO4i9A',
    youtubeVideoId: '5qap5aO4i9A',
    priceStandard: 34.99,
    priceExclusive: 249.99,
    isAvailable: true,
    createdAt: '2026-10-26T12:00:00Z',
  },
  {
    id: 'beat-3',
    title: 'Boom Bap Sunset',
    producer: 'BeatMaker',
    bpm: 90,
    musicalKey: 'A Major',
    genre: 'Boom Bap',
    tags: ['Vinyl', 'Warm'],
    youtubeUrl: 'https://www.youtube.com/watch?v=DWcJFNfaw90',
    youtubeVideoId: 'DWcJFNfaw90',
    priceStandard: 24.99,
    priceExclusive: 179.99,
    isAvailable: true,
    createdAt: '2026-10-27T12:00:00Z',
  },
];

function createMockRepository(beats: Beat[] = sampleBeats): BeatRepository {
  return {
    getAll: vi.fn(async () => beats),
    getById: vi.fn(async (id: string) => beats.find((b) => b.id === id) ?? null),
    save: vi.fn(async () => {}),
    delete: vi.fn(async () => {}),
  };
}

describe('BeatCatalogUseCases', () => {
  describe('getBeatById', () => {
    it('returns the matching beat from repository', async () => {
      const repo = createMockRepository();
      const useCases = new BeatCatalogUseCases(repo);

      const beat = await useCases.getBeatById('beat-1');
      expect(beat?.id).toBe('beat-1');
      expect(repo.getById).toHaveBeenCalledWith('beat-1');
    });

    it('returns null for blank/whitespace ID without calling repository', async () => {
      const repo = createMockRepository();
      const useCases = new BeatCatalogUseCases(repo);

      expect(await useCases.getBeatById('')).toBeNull();
      expect(await useCases.getBeatById('   ')).toBeNull();
      expect(repo.getById).not.toHaveBeenCalled();
    });

    it('returns null when beat does not exist', async () => {
      const repo = createMockRepository();
      const useCases = new BeatCatalogUseCases(repo);

      expect(await useCases.getBeatById('missing-id')).toBeNull();
    });
  });

  describe('getSimilarBeatsFor', () => {
    it('loads catalog and returns ranked similar beats excluding target beat', async () => {
      const repo = createMockRepository();
      const useCases = new BeatCatalogUseCases(repo);

      const similar = await useCases.getSimilarBeatsFor(sampleBeats[0], 2);
      expect(repo.getAll).toHaveBeenCalledTimes(1);
      expect(similar).toHaveLength(2);
      expect(similar.some((b) => b.id === 'beat-1')).toBe(false);
      expect(similar[0].id).toBe('beat-2');
    });
  });
});
