import { isFirebaseConfigured } from '../../../lib/firebase';
import { CustomerProfileRepository } from '../domain/customer-profile.repository';
import { FirestoreCustomerProfileRepository } from './firestore-customer-profile.repository';
import { LocalCustomerProfileRepository } from './local-customer-profile.repository';

let instance: CustomerProfileRepository | null = null;

export function getCustomerProfileRepository(): CustomerProfileRepository {
  if (!instance) {
    instance = isFirebaseConfigured
      ? new FirestoreCustomerProfileRepository()
      : new LocalCustomerProfileRepository();
  }
  return instance;
}
