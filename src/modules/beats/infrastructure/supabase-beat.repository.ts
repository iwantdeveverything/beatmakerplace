import { Beat } from '../domain/beat.entity';
import { BeatRepository } from '../domain/beat.repository';
import { supabase } from '../../../lib/supabase';

const TABLE_NAME = 'beats';

interface BeatRow {
  id: string;
  title: string;
  producer: string;
  bpm: number;
  musical_key: string;
  genre: string;
  tags: string[];
  youtube_url: string;
  youtube_video_id: string;
  cover_url: string;
  price_standard: number | string;
  price_wav: number | string | null;
  price_stems: number | string | null;
  price_exclusive: number | string;
  is_available: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

function mapRowToBeat(row: BeatRow): Beat {
  return {
    id: row.id,
    title: row.title,
    producer: row.producer,
    bpm: Number(row.bpm),
    musicalKey: row.musical_key,
    genre: row.genre,
    tags: Array.isArray(row.tags) ? row.tags : [],
    youtubeUrl: row.youtube_url,
    youtubeVideoId: row.youtube_video_id,
    coverUrl: row.cover_url || undefined,
    priceStandard: Number(row.price_standard),
    priceWav: row.price_wav !== null && row.price_wav !== undefined ? Number(row.price_wav) : undefined,
    priceStems:
      row.price_stems !== null && row.price_stems !== undefined ? Number(row.price_stems) : undefined,
    priceExclusive: Number(row.price_exclusive),
    isAvailable: Boolean(row.is_available),
    isFeatured: Boolean(row.is_featured),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapBeatToRow(beat: Beat): BeatRow {
  return {
    id: beat.id,
    title: beat.title,
    producer: beat.producer,
    bpm: Number(beat.bpm),
    musical_key: beat.musicalKey,
    genre: beat.genre,
    tags: beat.tags,
    youtube_url: beat.youtubeUrl,
    youtube_video_id: beat.youtubeVideoId,
    cover_url: beat.coverUrl ?? '',
    price_standard: Number(beat.priceStandard),
    price_wav: beat.priceWav !== undefined ? Number(beat.priceWav) : null,
    price_stems: beat.priceStems !== undefined ? Number(beat.priceStems) : null,
    price_exclusive: Number(beat.priceExclusive ?? 0),
    is_available: beat.isAvailable !== false,
    is_featured: Boolean(beat.isFeatured),
    created_at: beat.createdAt,
    updated_at: beat.updatedAt || new Date().toISOString(),
  };
}

export class SupabaseBeatRepository implements BeatRepository {
  async getAll(): Promise<Beat[]> {
    if (!supabase) {
      throw new Error('Supabase is not initialized');
    }

    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching beats from Supabase:', error);
      throw new Error(error.message);
    }

    return (data as BeatRow[]).map(mapRowToBeat);
  }

  async getById(id: string): Promise<Beat | null> {
    if (!supabase) {
      throw new Error('Supabase is not initialized');
    }

    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    return data ? mapRowToBeat(data as BeatRow) : null;
  }

  async save(beat: Beat): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase is not initialized');
    }

    const { error } = await supabase
      .from(TABLE_NAME)
      .upsert(mapBeatToRow(beat), { onConflict: 'id' });

    if (error) {
      throw new Error(error.message);
    }
  }

  async delete(id: string): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase is not initialized');
    }

    const { error } = await supabase.from(TABLE_NAME).delete().eq('id', id);

    if (error) {
      throw new Error(error.message);
    }
  }
}
