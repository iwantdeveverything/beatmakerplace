import { cache } from 'react';
import { Beat } from '../domain/beat.entity';
import { BeatCatalogUseCases } from '../application/beats.use-cases';
import { getBeatRepository } from './beat-repository.factory';
import { INITIAL_BEATS } from './mock-beats.data';
import {
  DEFAULT_STORE_SETTINGS,
  StoreSettings,
} from '../../settings/domain/store-settings.entity';
import { getStoreSettingsRepository } from '../../settings/infrastructure/store-settings-repository.factory';

export const loadServerBeatCatalog = cache(async (): Promise<Beat[]> => {
  try {
    const useCases = new BeatCatalogUseCases(getBeatRepository());
    const catalog = await useCases.listBeats();
    return catalog.length > 0 ? catalog : INITIAL_BEATS;
  } catch (error) {
    console.warn('Falling back to initial beat catalog on server:', error);
    return INITIAL_BEATS;
  }
});

export const loadServerBeatById = cache(
  async (id: string): Promise<Beat | null> => {
    const trimmedId = id.trim();
    if (!trimmedId) return null;

    try {
      const useCases = new BeatCatalogUseCases(getBeatRepository());
      const beat = await useCases.getBeatById(trimmedId);
      if (beat) return beat;
    } catch (error) {
      console.warn(`Falling back to initial beat lookup for ${trimmedId}:`, error);
    }

    return INITIAL_BEATS.find((item) => item.id === trimmedId) ?? null;
  }
);

export const loadServerStoreSettings = cache(
  async (): Promise<StoreSettings> => {
    try {
      const settings = await getStoreSettingsRepository().getSettings();
      return settings ?? DEFAULT_STORE_SETTINGS;
    } catch (error) {
      console.warn('Falling back to default store settings on server:', error);
      return DEFAULT_STORE_SETTINGS;
    }
  }
);
