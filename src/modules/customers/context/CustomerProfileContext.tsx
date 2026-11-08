'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAuth } from '../../auth/context/AuthContext';
import {
  createDefaultCustomerProfile,
  CustomerProfile,
} from '../domain/customer-profile.entity';
import { CustomerProfileUseCases } from '../application/customer-profile.use-cases';
import { getCustomerProfileRepository } from '../infrastructure/customer-profile-repository.factory';
import { pushGtmEvent } from '../../../components/GoogleTagManager';

const GUEST_FAVORITES_KEY = 'beatmakerplace_guest_favorites_v1';

interface CustomerProfileContextValue {
  profile: CustomerProfile | null;
  communityProfiles: CustomerProfile[];
  favoriteBeatIds: string[];
  loading: boolean;
  isFavoriteBeat: (beatId: string) => boolean;
  toggleFavoriteBeat: (beatId: string) => Promise<boolean>;
  updateProfile: (patch: Partial<CustomerProfile>) => Promise<CustomerProfile>;
  refreshCommunity: () => Promise<void>;
}

const CustomerProfileContext = createContext<
  CustomerProfileContextValue | undefined
>(undefined);

function readGuestFavorites(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GUEST_FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CustomerProfileProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();
  const useCases = useMemo(
    () => new CustomerProfileUseCases(getCustomerProfileRepository()),
    []
  );

  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [guestFavorites, setGuestFavorites] = useState<string[]>(() =>
    readGuestFavorites()
  );
  const [communityProfiles, setCommunityProfiles] = useState<CustomerProfile[]>(
    []
  );
  const [loading, setLoading] = useState<boolean>(true);

  const refreshCommunity = useCallback(async () => {
    const list = await useCases.listCommunityProfiles();
    setCommunityProfiles(list);
  }, [useCases]);

  useEffect(() => {
    let active = true;

    const syncState = async () => {
      try {
        if (user) {
          const loaded = await useCases.getOrCreateProfile(user);
          // Merge any guest favorites accumulated before login
          const localGuestFavs = readGuestFavorites();
          let finalProfile = loaded;
          if (localGuestFavs.length > 0) {
            const mergedIds = Array.from(
              new Set([...loaded.favoriteBeatIds, ...localGuestFavs])
            );
            if (mergedIds.length !== loaded.favoriteBeatIds.length) {
              finalProfile = await useCases.updateProfile(user.uid, {
                favoriteBeatIds: mergedIds,
              });
            }
          }
          const community = await useCases.listCommunityProfiles();
          if (active) {
            setProfile(finalProfile);
            setCommunityProfiles(community);
            setLoading(false);
          }
        } else {
          const community = await useCases.listCommunityProfiles();
          if (active) {
            setProfile(null);
            setCommunityProfiles(community);
            setLoading(false);
          }
        }
      } catch (err) {
        console.error('Error syncing customer profile:', err);
        if (active) {
          setLoading(false);
        }
      }
    };

    syncState();

    return () => {
      active = false;
    };
  }, [user, useCases]);

  const favoriteBeatIds = useMemo(() => {
    if (profile) {
      return profile.favoriteBeatIds;
    }
    return guestFavorites;
  }, [profile, guestFavorites]);

  const isFavoriteBeat = useCallback(
    (beatId: string) => favoriteBeatIds.includes(beatId),
    [favoriteBeatIds]
  );

  const toggleFavoriteBeat = useCallback(
    async (beatId: string): Promise<boolean> => {
      if (user) {
        const result = await useCases.toggleFavoriteBeat(user, beatId);
        setProfile(result.profile);
        await refreshCommunity();
        pushGtmEvent('favorite_beat_toggle', {
          beat_id: beatId,
          is_favorite: result.isFavorite,
          authenticated: true,
        });
        return result.isFavorite;
      }

      // Guest fallback so even before registering they can heart beats and see them merged upon signup!
      const exists = guestFavorites.includes(beatId);
      const next = exists
        ? guestFavorites.filter((id) => id !== beatId)
        : [...guestFavorites, beatId];
      setGuestFavorites(next);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(GUEST_FAVORITES_KEY, JSON.stringify(next));
      }
      pushGtmEvent('favorite_beat_toggle', {
        beat_id: beatId,
        is_favorite: !exists,
        authenticated: false,
      });
      return !exists;
    },
    [user, useCases, guestFavorites, refreshCommunity]
  );

  const updateProfile = useCallback(
    async (patch: Partial<CustomerProfile>): Promise<CustomerProfile> => {
      const targetUid = user?.uid || profile?.uid || 'guest-local-profile';
      const base =
        profile ||
        createDefaultCustomerProfile({
          uid: targetUid,
          email: user?.email,
          displayName: user?.displayName,
        });
      const saved = await useCases.updateProfile(base.uid, patch);
      setProfile(saved);
      await refreshCommunity();
      pushGtmEvent('customer_profile_updated', {
        uid: saved.uid,
        role: saved.role,
        genres_count: saved.favoriteGenres.length,
        is_public: saved.isPublicProfile,
      });
      return saved;
    },
    [user, profile, useCases, refreshCommunity]
  );

  return (
    <CustomerProfileContext.Provider
      value={{
        profile,
        communityProfiles,
        favoriteBeatIds,
        loading,
        isFavoriteBeat,
        toggleFavoriteBeat,
        updateProfile,
        refreshCommunity,
      }}
    >
      {children}
    </CustomerProfileContext.Provider>
  );
}

export function useCustomerProfile(): CustomerProfileContextValue {
  const context = useContext(CustomerProfileContext);
  if (!context) {
    throw new Error(
      'useCustomerProfile must be used within a CustomerProfileProvider'
    );
  }
  return context;
}
