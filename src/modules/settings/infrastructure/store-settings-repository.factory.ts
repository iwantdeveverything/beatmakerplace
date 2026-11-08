import { StoreSettingsRepository } from '../domain/store-settings.repository';
import { isFirebaseConfigured } from '../../../lib/firebase';
import { FirestoreStoreSettingsRepository } from './firestore-store-settings.repository';
import { LocalStoreSettingsRepository } from './local-store-settings.repository';

let instance: StoreSettingsRepository | null = null;

export function getStoreSettingsRepository(): StoreSettingsRepository {
  if (instance) return instance;

  if (isFirebaseConfigured) {
    instance = new FirestoreStoreSettingsRepository();
  } else {
    instance = new LocalStoreSettingsRepository();
  }

  return instance;
}
