import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PLAYER_APPEARANCE,
  PLAYER_PRESETS,
  deriveDeterministicCoverPalette,
  getSafeExternalHref,
  getSafeMediaUrl,
  hexToRgba,
  isValidHexColor,
  normalizePlayerAppearance,
  resolveEffectivePlayerConfig,
  resolvePlayerEasingCss,
} from './player-appearance.entity';

describe('player-appearance domain', () => {
  it('returns default configuration for empty or null input', () => {
    expect(normalizePlayerAppearance(null)).toEqual(DEFAULT_PLAYER_APPEARANCE);
    expect(normalizePlayerAppearance(undefined)).toEqual(DEFAULT_PLAYER_APPEARANCE);
    expect(normalizePlayerAppearance({})).toEqual(DEFAULT_PLAYER_APPEARANCE);
  });

  it('sanitizes invalid enums and clamps out-of-range numeric values', () => {
    const result = normalizePlayerAppearance({
      shape: 'triangle',
      layout: 'invalid-layout',
      surfaceStyle: 'plasma',
      buttonStyle: 'glass-3d',
      progressStyle: 'wave-9000',
      coverShape: 'hex',
      volumeStyle: 'mega',
      enterAnimation: 'explode',
      exitAnimation: 'vanish',
      animationEasing: 'wobble',
      blurPx: 999,
      bgOpacity: 2,
      dynamicIntensity: 180,
      bottomOffsetPx: -12,
      animationDurationMs: 5000,
    });

    expect(result.shape).toBe(DEFAULT_PLAYER_APPEARANCE.shape);
    expect(result.layout).toBe(DEFAULT_PLAYER_APPEARANCE.layout);
    expect(result.surfaceStyle).toBe(DEFAULT_PLAYER_APPEARANCE.surfaceStyle);
    expect(result.buttonStyle).toBe(DEFAULT_PLAYER_APPEARANCE.buttonStyle);
    expect(result.progressStyle).toBe(DEFAULT_PLAYER_APPEARANCE.progressStyle);
    expect(result.coverShape).toBe(DEFAULT_PLAYER_APPEARANCE.coverShape);
    expect(result.volumeStyle).toBe(DEFAULT_PLAYER_APPEARANCE.volumeStyle);
    expect(result.enterAnimation).toBe(DEFAULT_PLAYER_APPEARANCE.enterAnimation);
    expect(result.exitAnimation).toBe(DEFAULT_PLAYER_APPEARANCE.exitAnimation);
    expect(result.animationEasing).toBe(DEFAULT_PLAYER_APPEARANCE.animationEasing);

    expect(result.blurPx).toBe(32);
    expect(result.bgOpacity).toBe(15);
    expect(result.dynamicIntensity).toBe(100);
    expect(result.bottomOffsetPx).toBe(0);
    expect(result.animationDurationMs).toBe(1000);
  });

  it('validates hex colors strictly and rejects CSS injection strings', () => {
    expect(isValidHexColor('#22d3ee')).toBe(true);
    expect(isValidHexColor('#fff')).toBe(true);
    expect(isValidHexColor('red')).toBe(false);
    expect(isValidHexColor('#22d3ee; background:url(evil)')).toBe(false);

    const normalized = normalizePlayerAppearance({
      customBgColor: 'url(javascript:alert(1))',
      accentColor: '#FF55AA',
      licenseCtaLabel: '   Comprar Ahora   ',
    });

    expect(normalized.customBgColor).toBe(DEFAULT_PLAYER_APPEARANCE.customBgColor);
    expect(normalized.accentColor).toBe('#ff55aa');
    expect(normalized.licenseCtaLabel).toBe('Comprar Ahora');
    expect(hexToRgba('#fff', 0.5)).toBe('rgba(255, 255, 255, 0.50)');
  });

  it('forces allowMinimize and allowClose ON in admin contextMode', () => {
    const locked = {
      ...DEFAULT_PLAYER_APPEARANCE,
      allowMinimize: false,
      allowClose: false,
    };

    const storefront = resolveEffectivePlayerConfig(locked, 'storefront');
    expect(storefront.allowMinimize).toBe(false);
    expect(storefront.allowClose).toBe(false);

    const admin = resolveEffectivePlayerConfig(locked, 'admin');
    expect(admin.allowMinimize).toBe(true);
    expect(admin.allowClose).toBe(true);
  });

  it('normalizes every built-in preset cleanly without dropping fields', () => {
    expect(PLAYER_PRESETS.length).toBe(6);
    for (const preset of PLAYER_PRESETS) {
      const resolved = normalizePlayerAppearance(
        preset.config as Record<string, unknown>
      );
      expect(resolved.shape).toBeDefined();
      expect(resolved.surfaceStyle).toBeDefined();
      expect(resolvePlayerEasingCss(resolved.animationEasing)).toBeTruthy();
    }
  });

  it('generates deterministic cover palettes per beat seed', () => {
    const a1 = deriveDeterministicCoverPalette('beat-001');
    const a2 = deriveDeterministicCoverPalette('beat-001');
    const b = deriveDeterministicCoverPalette('beat-002');

    expect(a1).toEqual(a2);
    expect(a1.primary).not.toBe(b.primary);
    expect(isValidHexColor(a1.primary)).toBe(true);
    expect(isValidHexColor(a1.secondary)).toBe(true);
    expect(isValidHexColor(a1.tintBg)).toBe(true);
    expect(a1.glow).toContain('rgba(');
  });

  it('sanitizes external links and media URLs strictly', () => {
    expect(getSafeExternalHref('https://wa.me/123456789?text=hola')).toBe(
      'https://wa.me/123456789?text=hola'
    );
    expect(getSafeExternalHref('http://example.com/beat')).toBe(
      'http://example.com/beat'
    );
    expect(getSafeExternalHref('javascript:alert(1)')).toBeNull();
    expect(getSafeExternalHref('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(getSafeExternalHref('/relative/path')).toBeNull();
    expect(getSafeExternalHref('')).toBeNull();

    expect(getSafeMediaUrl('/covers/beat-1.webp')).toBe('/covers/beat-1.webp');
    expect(getSafeMediaUrl('https://img.youtube.com/vi/abc12345678/hqdefault.jpg')).toBe(
      'https://img.youtube.com/vi/abc12345678/hqdefault.jpg'
    );
    expect(getSafeMediaUrl('//evil.example.com/x.png')).toBeNull();
    expect(getSafeMediaUrl('/\\evil.example.com/x.png')).toBeNull();
    expect(getSafeMediaUrl('javascript:alert(1)')).toBeNull();
    expect(getSafeMediaUrl('data:image/svg+xml,<svg onload=alert(1)>')).toBeNull();
  });
});
