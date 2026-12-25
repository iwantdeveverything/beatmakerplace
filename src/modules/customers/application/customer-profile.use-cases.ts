import {
  createDefaultCustomerProfile,
  CustomerProfile,
  sanitizeHandle,
  toggleFavoriteBeatInProfile,
  validateCustomerProfile,
} from '../domain/customer-profile.entity';
import { CustomerProfileRepository } from '../domain/customer-profile.repository';

export class CustomerProfileUseCases {
  constructor(private readonly repository: CustomerProfileRepository) {}

  async getOrCreateProfile(user: {
    uid: string;
    email?: string | null;
    displayName?: string | null;
  }): Promise<CustomerProfile> {
    const existing = await this.repository.getByUid(user.uid);
    if (existing) {
      return existing;
    }

    const created = createDefaultCustomerProfile(user);
    return this.repository.save(created);
  }

  async updateProfile(
    uid: string,
    patch: Partial<CustomerProfile>
  ): Promise<CustomerProfile> {
    const existing =
      (await this.repository.getByUid(uid)) ||
      createDefaultCustomerProfile({
        uid,
        email: patch.email,
        displayName: patch.displayName,
      });

    const nextProfile: CustomerProfile = {
      ...existing,
      ...patch,
      uid: existing.uid,
      displayName: (patch.displayName ?? existing.displayName).trim().slice(0, 80),
      handle: sanitizeHandle(
        patch.handle ?? patch.displayName ?? existing.handle
      ),
      email: (patch.email ?? existing.email).trim().slice(0, 160),
      bio: (patch.bio ?? existing.bio).trim().slice(0, 400),
      role: patch.role ?? existing.role,
      favoriteGenres: (patch.favoriteGenres ?? existing.favoriteGenres).slice(
        0,
        20
      ),
      favoriteMoods: (patch.favoriteMoods ?? existing.favoriteMoods).slice(
        0,
        20
      ),
      favoriteBeatIds: (
        patch.favoriteBeatIds ?? existing.favoriteBeatIds
      ).slice(0, 200),
      socialLinks: {
        ...existing.socialLinks,
        ...(patch.socialLinks || {}),
      },
      isPublicProfile:
        patch.isPublicProfile ?? existing.isPublicProfile ?? false,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };

    validateCustomerProfile(nextProfile);
    return this.repository.save(nextProfile);
  }

  async toggleFavoriteBeat(
    user: { uid: string; email?: string | null; displayName?: string | null },
    beatId: string
  ): Promise<{ profile: CustomerProfile; isFavorite: boolean }> {
    const existing = await this.getOrCreateProfile(user);
    const { profile, isFavorite } = toggleFavoriteBeatInProfile(
      existing,
      beatId
    );
    validateCustomerProfile(profile);
    const saved = await this.repository.save(profile);
    return { profile: saved, isFavorite };
  }

  async listCommunityProfiles(): Promise<CustomerProfile[]> {
    return this.repository.listPublicProfiles();
  }
}
