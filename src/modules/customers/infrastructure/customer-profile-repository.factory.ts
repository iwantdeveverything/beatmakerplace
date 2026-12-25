import { isSupabaseConfigured } from '../../../lib/supabase';
import { CustomerProfileRepository } from '../domain/customer-profile.repository';
import { SupabaseCustomerProfileRepository } from './supabase-customer-profile.repository';
import { LocalCustomerProfileRepository } from './local-customer-profile.repository';

let instance: CustomerProfileRepository | null = null;

export function getCustomerProfileRepository(): CustomerProfileRepository {
  if (!instance) {
    instance = isSupabaseConfigured
      ? new SupabaseCustomerProfileRepository()
      : new LocalCustomerProfileRepository();
  }
  return instance;
}
