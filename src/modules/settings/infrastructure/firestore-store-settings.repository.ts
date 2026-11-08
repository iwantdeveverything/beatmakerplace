import {
  DEFAULT_STORE_SETTINGS,
  StoreSettings,
} from '../domain/store-settings.entity';
import { StoreSettingsRepository } from '../domain/store-settings.repository';
import { db } from '../../../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const COLLECTION_NAME = 'settings';
const DOCUMENT_ID = 'store';

export class FirestoreStoreSettingsRepository implements StoreSettingsRepository {
  async getSettings(): Promise<StoreSettings> {
    if (!db) {
      throw new Error('Firestore is not initialized');
    }

    try {
      const docRef = doc(db, COLLECTION_NAME, DOCUMENT_ID);
      const snap = await getDoc(docRef);

      if (!snap.exists()) {
        return DEFAULT_STORE_SETTINGS;
      }

      const data = snap.data() as Partial<StoreSettings>;
      return {
        ...DEFAULT_STORE_SETTINGS,
        ...data,
        id: 'store',
        licenseTiers:
          data.licenseTiers && data.licenseTiers.length > 0
            ? data.licenseTiers
            : DEFAULT_STORE_SETTINGS.licenseTiers,
      };
    } catch (error) {
      console.error('Error fetching store settings from Firestore:', error);
      return DEFAULT_STORE_SETTINGS;
    }
  }

  async saveSettings(settings: StoreSettings): Promise<void> {
    if (!db) {
      throw new Error('Firestore is not initialized');
    }

    const docRef = doc(db, COLLECTION_NAME, DOCUMENT_ID);
    await setDoc(docRef, { ...settings, id: 'store' }, { merge: true });
  }
}
