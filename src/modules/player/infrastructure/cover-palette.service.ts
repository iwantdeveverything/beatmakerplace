'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  type CoverPalette,
  deriveDeterministicCoverPalette,
  hexToRgba,
} from '../domain/player-appearance.entity';

const paletteCache = new Map<string, CoverPalette>();

const NON_CORS_HOSTS = ['img.youtube.com', 'i.ytimg.com'];

function isSafeForCanvasSampling(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('data:image/')) return true;
  if (typeof window === 'undefined') return false;
  try {
    const parsed = new URL(url, window.location.origin);
    if (NON_CORS_HOSTS.some((host) => parsed.hostname.endsWith(host))) {
      return false;
    }
    return parsed.origin === window.location.origin;
  } catch {
    return false;
  }
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, '0');
  return `#${clamp(r)}${clamp(g)}${clamp(b)}`;
}

function extractDominantFromImage(img: HTMLImageElement): CoverPalette | null {
  try {
    const size = 16;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    let bestR = 34;
    let bestG = 211;
    let bestB = 238;
    let bestScore = -1;
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let count = 0;

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 180) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      sumR += r;
      sumG += g;
      sumB += b;
      count += 1;

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const lum = (max + min) / 2;
      const sat = max === min ? 0 : (max - min) / (lum > 127 ? 510 - max - min : max + min);
      const lumPenalty = lum < 38 || lum > 228 ? 0.25 : 1;
      const score = sat * lumPenalty;

      if (score > bestScore) {
        bestScore = score;
        bestR = r;
        bestG = g;
        bestB = b;
      }
    }

    if (count === 0) return null;

    const avgR = sumR / count;
    const avgG = sumG / count;
    const avgB = sumB / count;
    const primary = rgbToHex(
      Math.max(bestR, 58),
      Math.max(bestG, 58),
      Math.max(bestB, 58)
    );
    const secondary = rgbToHex(
      Math.min(255, avgR * 0.8 + bestR * 0.25 + 24),
      Math.min(255, avgG * 0.8 + bestG * 0.25 + 24),
      Math.min(255, avgB * 0.8 + bestB * 0.25 + 24)
    );
    const tintBg = rgbToHex(avgR * 0.22, avgG * 0.22, avgB * 0.26);

    return {
      primary,
      secondary,
      glow: hexToRgba(primary, 0.48),
      tintBg,
    };
  } catch {
    return null;
  }
}

/**
 * Returns a deterministic color palette derived immediately from `fallbackSeed`.
 * When `coverUrl` is CORS-safe (same-origin or data URI), asynchronously extracts
 * its vibrant dominant color via an offscreen 16x16 canvas and caches it.
 * Known non-CORS hosts (img.youtube.com, i.ytimg.com) are skipped to prevent
 * browser console errors; the player renders the real blurred cover <img> behind
 * a contrast scrim for genuine cover colors on any host.
 */
export function useCoverPalette(
  coverUrl: string | undefined,
  fallbackSeed: string,
  enabled: boolean
): CoverPalette {
  const fallback = useMemo(
    () => deriveDeterministicCoverPalette(fallbackSeed),
    [fallbackSeed]
  );

  const [extracted, setExtracted] = useState<{
    url: string;
    palette: CoverPalette;
  } | null>(null);

  useEffect(() => {
    if (!enabled || !coverUrl || !isSafeForCanvasSampling(coverUrl)) {
      return;
    }

    const cached = paletteCache.get(coverUrl);
    if (cached) {
      const raf = window.requestAnimationFrame(() => {
        setExtracted({ url: coverUrl, palette: cached });
      });
      return () => window.cancelAnimationFrame(raf);
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const palette = extractDominantFromImage(img);
      if (palette) {
        paletteCache.set(coverUrl, palette);
        setExtracted({ url: coverUrl, palette });
      }
    };
    img.src = coverUrl;

    return () => {
      cancelled = true;
    };
  }, [coverUrl, enabled]);

  if (enabled && coverUrl && extracted?.url === coverUrl) {
    return extracted.palette;
  }
  return fallback;
}
