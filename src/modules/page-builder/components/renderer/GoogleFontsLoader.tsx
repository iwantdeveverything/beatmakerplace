'use client';

import { useEffect } from 'react';
import { buildGoogleFontsUrl } from '../../domain/fonts-catalog';

const LINK_ATTR = 'data-pb-google-fonts';

export function GoogleFontsLoader({ families }: { families: string[] }) {
  const key = families.join(',');

  useEffect(() => {
    const url = buildGoogleFontsUrl(families);
    if (!url) return;

    const existing = document.querySelector(
      `link[${LINK_ATTR}="true"]`
    ) as HTMLLinkElement | null;

    if (existing) {
      if (existing.href !== url) {
        existing.href = url;
      }
      return;
    }

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = url;
    link.setAttribute(LINK_ATTR, 'true');
    document.head.appendChild(link);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return null;
}
