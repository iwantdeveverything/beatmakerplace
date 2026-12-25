import { describe, expect, it } from 'vitest';
import {
  createDefaultCustomerProfile,
  normalizeSocialUrl,
  sanitizeHandle,
  toggleFavoriteBeatInProfile,
  toggleStringSelection,
  validateCustomerProfile,
} from './customer-profile.entity';

describe('CustomerProfile Domain Entity', () => {
  it('creates a valid default profile from an authenticated user', () => {
    const profile = createDefaultCustomerProfile({
      uid: 'user-123',
      email: 'nova@studio.com',
      displayName: 'MC Nova',
    });

    expect(profile.uid).toBe('user-123');
    expect(profile.displayName).toBe('MC Nova');
    expect(profile.handle).toBe('@mcnova');
    expect(profile.favoriteGenres).toContain('Trap');
    expect(() => validateCustomerProfile(profile)).not.toThrow();
  });

  it('toggles favorite beat IDs on and off cleanly', () => {
    const base = createDefaultCustomerProfile({
      uid: 'user-123',
      displayName: 'MC Nova',
    });

    const added = toggleFavoriteBeatInProfile(base, 'beat-1');
    expect(added.isFavorite).toBe(true);
    expect(added.profile.favoriteBeatIds).toEqual(['beat-1']);

    const removed = toggleFavoriteBeatInProfile(added.profile, 'beat-1');
    expect(removed.isFavorite).toBe(false);
    expect(removed.profile.favoriteBeatIds).toEqual([]);
  });

  it('normalizes social media handles and URLs across platforms', () => {
    expect(normalizeSocialUrl('instagram', '@mcnova.music')).toBe(
      'https://instagram.com/mcnova.music'
    );
    expect(normalizeSocialUrl('tiktok', 'mcnova')).toBe(
      'https://tiktok.com/@mcnova'
    );
    expect(
      normalizeSocialUrl('spotify', 'https://open.spotify.com/artist/123')
    ).toBe('https://open.spotify.com/artist/123');
    expect(sanitizeHandle('@@Nova_Official!!')).toBe('@nova_official');
  });

  it('toggles genre and mood selections respecting max items', () => {
    const step1 = toggleStringSelection(['Trap'], 'Drill');
    expect(step1).toEqual(['Trap', 'Drill']);

    const step2 = toggleStringSelection(step1, 'Trap');
    expect(step2).toEqual(['Drill']);
  });
});
