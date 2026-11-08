import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { CustomerProfile } from '../domain/customer-profile.entity';
import { CustomerProfileRepository } from '../domain/customer-profile.repository';
import { LocalCustomerProfileRepository } from './local-customer-profile.repository';

const COLLECTION_NAME = 'customers';

export class FirestoreCustomerProfileRepository implements CustomerProfileRepository {
  private readonly localFallback = new LocalCustomerProfileRepository();

  async getByUid(uid: string): Promise<CustomerProfile | null> {
    if (!db) {
      return this.localFallback.getByUid(uid);
    }

    try {
      const docRef = doc(db, COLLECTION_NAME, uid);
      const snapshot = await getDoc(docRef);
      if (snapshot.exists()) {
        const data = snapshot.data() as CustomerProfile;
        await this.localFallback.save(data);
        return data;
      }
      return this.localFallback.getByUid(uid);
    } catch (err) {
      console.warn(
        'Firestore customer profile read failed; using local fallback:',
        err
      );
      return this.localFallback.getByUid(uid);
    }
  }

  async save(profile: CustomerProfile): Promise<CustomerProfile> {
    await this.localFallback.save(profile);

    if (!db) {
      return profile;
    }

    try {
      const docRef = doc(db, COLLECTION_NAME, profile.uid);
      await setDoc(docRef, profile, { merge: true });
      return profile;
    } catch (err) {
      console.warn(
        'Firestore customer profile write failed; saved in local fallback:',
        err
      );
      return profile;
    }
  }

  async listPublicProfiles(): Promise<CustomerProfile[]> {
    if (!db) {
      return this.localFallback.listPublicProfiles();
    }

    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('isPublicProfile', '==', true),
        limit(24)
      );
      const snapshot = await getDocs(q);
      if (snapshot.empty) {
        return this.localFallback.listPublicProfiles();
      }
      return snapshot.docs.map((d) => d.data() as CustomerProfile);
    } catch (err) {
      console.warn(
        'Firestore public profiles query failed; using local fallback:',
        err
      );
      return this.localFallback.listPublicProfiles();
    }
  }
}
