import { BeatRepository } from '../domain/beat.repository';
import { isSupabaseConfigured } from '../../../lib/supabase';
import { SupabaseBeatRepository } from './supabase-beat.repository';
import { LocalBeatRepository } from './local-beat.repository';

let instance: BeatRepository | null = null;

export function getBeatRepository(): BeatRepository {
  if (instance) return instance;

  if (isSupabaseConfigured) {
    instance = new SupabaseBeatRepository();
  } else {
    instance = new LocalBeatRepository();
  }

  return instance;
}
