import { isSupabaseConfigured } from '../../../lib/supabase';
import type { PageBuilderRepository } from '../domain/page-builder.repository';
import { LocalPageBuilderRepository } from './local-page-builder.repository';
import { SupabasePageBuilderRepository } from './supabase-page-builder.repository';

let cachedRepository: PageBuilderRepository | null = null;

export function getPageBuilderRepository(): PageBuilderRepository {
  if (!cachedRepository) {
    cachedRepository = isSupabaseConfigured
      ? new SupabasePageBuilderRepository()
      : new LocalPageBuilderRepository();
  }
  return cachedRepository;
}
