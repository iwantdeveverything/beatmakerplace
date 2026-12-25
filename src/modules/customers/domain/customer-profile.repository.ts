import { CustomerProfile } from './customer-profile.entity';

export interface CustomerProfileRepository {
  getByUid(uid: string): Promise<CustomerProfile | null>;
  save(profile: CustomerProfile): Promise<CustomerProfile>;
  listPublicProfiles(): Promise<CustomerProfile[]>;
}
