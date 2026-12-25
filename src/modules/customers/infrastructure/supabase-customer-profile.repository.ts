import { supabase } from '../../../lib/supabase';
import {
  CustomerProfile,
  CustomerRole,
  CustomerSocialLinks,
} from '../domain/customer-profile.entity';
import { CustomerProfileRepository } from '../domain/customer-profile.repository';
import { LocalCustomerProfileRepository } from './local-customer-profile.repository';

const PRIVATE_TABLE = 'customer_profiles';
const PUBLIC_TABLE = 'public_customer_profiles';

interface PrivateProfileRow {
  id: string;
  display_name: string;
  handle: string;
  email: string;
  bio: string;
  role: CustomerRole;
  favorite_genres: string[];
  favorite_moods: string[];
  favorite_beat_ids: string[];
  social_links: CustomerSocialLinks | null;
  is_public_profile: boolean;
  created_at: string;
  updated_at: string;
}

interface PublicProfileRow {
  id: string;
  display_name: string;
  handle: string;
  bio: string;
  role: CustomerRole;
  favorite_genres: string[];
  favorite_moods: string[];
  favorite_beat_ids: string[];
  social_links: CustomerSocialLinks | null;
  created_at: string;
  updated_at: string;
}

function mapPrivateRow(row: PrivateProfileRow): CustomerProfile {
  return {
    uid: row.id,
    displayName: row.display_name,
    handle: row.handle,
    email: row.email || '',
    bio: row.bio || '',
    role: row.role,
    favoriteGenres: Array.isArray(row.favorite_genres) ? row.favorite_genres : [],
    favoriteMoods: Array.isArray(row.favorite_moods) ? row.favorite_moods : [],
    favoriteBeatIds: Array.isArray(row.favorite_beat_ids) ? row.favorite_beat_ids : [],
    socialLinks: row.social_links || {},
    isPublicProfile: Boolean(row.is_public_profile),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapPublicRow(row: PublicProfileRow): CustomerProfile {
  return {
    uid: row.id,
    displayName: row.display_name,
    handle: row.handle,
    email: '',
    bio: row.bio || '',
    role: row.role,
    favoriteGenres: Array.isArray(row.favorite_genres) ? row.favorite_genres : [],
    favoriteMoods: Array.isArray(row.favorite_moods) ? row.favorite_moods : [],
    favoriteBeatIds: Array.isArray(row.favorite_beat_ids) ? row.favorite_beat_ids : [],
    socialLinks: row.social_links || {},
    isPublicProfile: true,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SupabaseCustomerProfileRepository implements CustomerProfileRepository {
  private readonly localFallback = new LocalCustomerProfileRepository();

  async getByUid(uid: string): Promise<CustomerProfile | null> {
    if (!supabase) {
      if (process.env.NODE_ENV !== 'production') {
        return this.localFallback.getByUid(uid);
      }
      throw new Error('Supabase is not initialized');
    }

    const { data, error } = await supabase
      .from(PRIVATE_TABLE)
      .select('*')
      .eq('id', uid)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    return data ? mapPrivateRow(data as PrivateProfileRow) : null;
  }

  async save(profile: CustomerProfile): Promise<CustomerProfile> {
    if (!supabase) {
      if (process.env.NODE_ENV !== 'production') {
        return this.localFallback.save(profile);
      }
      throw new Error('Supabase is not initialized');
    }

    const privateRow: PrivateProfileRow = {
      id: profile.uid,
      display_name: profile.displayName,
      handle: profile.handle,
      email: profile.email || '',
      bio: profile.bio || '',
      role: profile.role,
      favorite_genres: profile.favoriteGenres,
      favorite_moods: profile.favoriteMoods,
      favorite_beat_ids: profile.favoriteBeatIds,
      social_links: profile.socialLinks || {},
      is_public_profile: Boolean(profile.isPublicProfile),
      created_at: profile.createdAt,
      updated_at: profile.updatedAt,
    };

    const { error: privateError } = await supabase
      .from(PRIVATE_TABLE)
      .upsert(privateRow, { onConflict: 'id' });

    if (privateError) {
      throw new Error(privateError.message);
    }

    if (profile.isPublicProfile) {
      const publicRow: PublicProfileRow = {
        id: profile.uid,
        display_name: profile.displayName,
        handle: profile.handle,
        bio: profile.bio || '',
        role: profile.role,
        favorite_genres: profile.favoriteGenres,
        favorite_moods: profile.favoriteMoods,
        favorite_beat_ids: profile.favoriteBeatIds,
        social_links: profile.socialLinks || {},
        created_at: profile.createdAt,
        updated_at: profile.updatedAt,
      };

      const { error: publicError } = await supabase
        .from(PUBLIC_TABLE)
        .upsert(publicRow, { onConflict: 'id' });

      if (publicError) {
        throw new Error(publicError.message);
      }
    } else {
      const { error: deleteError } = await supabase
        .from(PUBLIC_TABLE)
        .delete()
        .eq('id', profile.uid);

      if (deleteError) {
        throw new Error(deleteError.message);
      }
    }

    return profile;
  }

  async listPublicProfiles(): Promise<CustomerProfile[]> {
    if (!supabase) {
      if (process.env.NODE_ENV !== 'production') {
        return this.localFallback.listPublicProfiles();
      }
      throw new Error('Supabase is not initialized');
    }

    const { data, error } = await supabase
      .from(PUBLIC_TABLE)
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(24);

    if (error) {
      throw new Error(error.message);
    }

    return (data as PublicProfileRow[]).map(mapPublicRow);
  }
}
