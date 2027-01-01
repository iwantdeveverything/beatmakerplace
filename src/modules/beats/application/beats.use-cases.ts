import { Beat, getYouTubeThumbnail, validateBeatInput } from '../domain/beat.entity';
import { getSimilarBeats } from '../domain/beat-detail.domain';
import { BeatRepository } from '../domain/beat.repository';

export interface UpsertBeatCommand {
  id?: string;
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
  priceExclusive: number;
  isAvailable?: boolean;
  isFeatured?: boolean;
  createdAt?: string;
}

export class BeatCatalogUseCases {
  constructor(private readonly repository: BeatRepository) {}

  async listBeats(): Promise<Beat[]> {
    return this.repository.getAll();
  }

  async getBeatById(id: string): Promise<Beat | null> {
    const trimmedId = id.trim();
    if (!trimmedId) {
      return null;
    }
    return this.repository.getById(trimmedId);
  }

  async getSimilarBeatsFor(beat: Beat, limit: number = 4): Promise<Beat[]> {
    const catalog = await this.repository.getAll();
    return getSimilarBeats(beat, catalog, limit);
  }

  async upsertBeat(command: UpsertBeatCommand): Promise<Beat> {
    const validation = validateBeatInput({
      title: command.title,
      producer: command.producer,
      bpm: command.bpm,
      youtubeVideoId: command.youtubeVideoId,
      priceStandard: command.priceStandard,
      priceWav: command.priceWav,
      priceStems: command.priceStems,
      priceExclusive: command.priceExclusive,
    });

    if (!validation.valid) {
      throw new Error(validation.error || 'Invalid beat data');
    }

    const now = new Date().toISOString();
    const videoId = command.youtubeVideoId.trim();

    const beat: Beat = {
      id: command.id || `beat-${Date.now()}`,
      title: command.title.trim(),
      producer: command.producer.trim(),
      bpm: Number(command.bpm),
      musicalKey: command.musicalKey.trim(),
      genre: command.genre.trim(),
      tags: command.tags.map((t) => t.trim()).filter(Boolean).slice(0, 20),
      youtubeUrl: command.youtubeUrl.trim() || `https://www.youtube.com/watch?v=${videoId}`,
      youtubeVideoId: videoId,
      coverUrl: command.coverUrl?.trim() || getYouTubeThumbnail(videoId),
      priceStandard: Number(command.priceStandard),
      priceWav:
        command.priceWav !== undefined
          ? Number(command.priceWav)
          : Math.round(Number(command.priceStandard) * 1.6 * 100) / 100,
      priceStems:
        command.priceStems !== undefined
          ? Number(command.priceStems)
          : Math.round(Number(command.priceStandard) * 3 * 100) / 100,
      priceExclusive: Number(command.priceExclusive),
      isAvailable: command.isAvailable ?? true,
      isFeatured: Boolean(command.isFeatured),
      createdAt: command.createdAt || now,
      updatedAt: now,
    };

    await this.repository.save(beat);
    return beat;
  }

  async deleteBeat(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
