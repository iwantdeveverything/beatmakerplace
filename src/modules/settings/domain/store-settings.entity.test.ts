import { describe, it, expect } from 'vitest';
import {
  DEFAULT_STORE_SETTINGS,
  isSafeHttpUrl,
  validateStoreSettings,
  sanitizeWhatsAppPhone,
  resolveBeatLicenseOptions,
} from './store-settings.entity';
import { Beat } from '../../beats/domain/beat.entity';

describe('StoreSettings Domain Entity & White-Label Helpers', () => {
  it('provides complete default white-label store settings with 4 license tiers', () => {
    expect(DEFAULT_STORE_SETTINGS.id).toBe('store');
    expect(DEFAULT_STORE_SETTINGS.brandName).toBe('BeatMakerPlace');
    expect(DEFAULT_STORE_SETTINGS.licenseTiers).toHaveLength(4);
    expect(DEFAULT_STORE_SETTINGS.licenseTiers.map((t) => t.id)).toEqual([
      'mp3',
      'wav',
      'stems',
      'exclusive',
    ]);
  });

  it('sanitizes WhatsApp phone numbers by stripping non-digits', () => {
    expect(sanitizeWhatsAppPhone('+54 (911) 2233-4455')).toBe('5491122334455');
    expect(sanitizeWhatsAppPhone('52 123 456 7890')).toBe('521234567890');
  });

  it('validates store settings and rejects invalid brand, producer, or phone', () => {
    expect(validateStoreSettings(DEFAULT_STORE_SETTINGS)).toEqual({ valid: true });

    expect(
      validateStoreSettings({
        ...DEFAULT_STORE_SETTINGS,
        brandName: '   ',
      }).valid
    ).toBe(false);

    expect(
      validateStoreSettings({
        ...DEFAULT_STORE_SETTINGS,
        whatsAppPhone: '123',
      }).valid
    ).toBe(false);

    expect(
      validateStoreSettings({
        ...DEFAULT_STORE_SETTINGS,
        licenseTiers: [],
      }).valid
    ).toBe(false);
  });

  it('resolves beat-specific prices across all 4 license tiers with fallback to store defaults', () => {
    const sampleBeat: Beat = {
      id: 'beat-101',
      title: 'Obsidian 808',
      producer: 'KronoBeats',
      bpm: 144,
      musicalKey: 'F Minor',
      genre: 'Trap',
      tags: ['Dark', '808'],
      youtubeUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
      youtubeVideoId: 'jfKfPfyJRdk',
      priceStandard: 25,
      priceWav: 45,
      priceStems: 95,
      priceExclusive: 250,
      isAvailable: true,
      createdAt: '2026-11-08T00:00:00Z',
    };

    const options = resolveBeatLicenseOptions(sampleBeat, DEFAULT_STORE_SETTINGS);
    expect(options).toHaveLength(4);
    expect(options.find((o) => o.id === 'mp3')?.price).toBe(25);
    expect(options.find((o) => o.id === 'wav')?.price).toBe(45);
    expect(options.find((o) => o.id === 'stems')?.price).toBe(95);
    expect(options.find((o) => o.id === 'exclusive')?.price).toBe(250);
  });

  it('validates http/https URL schemes for socialLinks and rejects unsafe schemes', () => {
    expect(isSafeHttpUrl('')).toBe(true);
    expect(isSafeHttpUrl('   ')).toBe(true);
    expect(isSafeHttpUrl('https://instagram.com/producer')).toBe(true);
    expect(isSafeHttpUrl('http://youtube.com/@producer')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeHttpUrl('not-a-valid-url')).toBe(false);

    expect(
      validateStoreSettings({
        ...DEFAULT_STORE_SETTINGS,
        socialLinks: {
          ...DEFAULT_STORE_SETTINGS.socialLinks,
          instagram: 'javascript:alert(1)',
        },
      }).valid
    ).toBe(false);

    expect(
      validateStoreSettings({
        ...DEFAULT_STORE_SETTINGS,
        socialLinks: {
          ...DEFAULT_STORE_SETTINGS.socialLinks,
          tiktok: 'data:text/html,hi',
        },
      }).valid
    ).toBe(false);
  });

  it('validates gtmContainerId inside validateStoreSettings', () => {
    expect(
      validateStoreSettings({ ...DEFAULT_STORE_SETTINGS, gtmContainerId: '' }).valid
    ).toBe(true);
    expect(
      validateStoreSettings({
        ...DEFAULT_STORE_SETTINGS,
        gtmContainerId: 'GTM-ABC1234',
      }).valid
    ).toBe(true);
    expect(
      validateStoreSettings({
        ...DEFAULT_STORE_SETTINGS,
        gtmContainerId: 'GTM-12',
      }).valid
    ).toBe(false);
    expect(
      validateStoreSettings({
        ...DEFAULT_STORE_SETTINGS,
        gtmContainerId: 'UA-12345',
      }).valid
    ).toBe(false);
    expect(
      validateStoreSettings({
        ...DEFAULT_STORE_SETTINGS,
        gtmContainerId: 'GTM-BAD!',
      }).valid
    ).toBe(false);
  });
});
