'use client';

import { useEffect } from 'react';
import {
  ALL_EXTERNAL_FONT_FAMILIES,
  buildSingleGoogleFontUrl,
} from '../../domain/fonts-catalog';

const FONT_LINK_ATTR = 'data-pb-google-font';
const PRECONNECT_ATTR = 'data-pb-gf-preconnect';

function ensurePreconnect(id: string, href: string, crossOrigin?: boolean) {
  if (document.querySelector(`link[${PRECONNECT_ATTR}="${id}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'preconnect';
  link.href = href;
  if (crossOrigin) {
    link.crossOrigin = 'anonymous';
  }
  link.setAttribute(PRECONNECT_ATTR, id);
  document.head.appendChild(link);
}

export function GoogleFontsLoader({
  families,
  preloadAll = false,
}: {
  families: string[];
  preloadAll?: boolean;
}) {
  const key = `${preloadAll ? 'all:' : ''}${families.join(',')}`;

  useEffect(() => {
    const targets = Array.from(
      new Set(
        preloadAll ? [...ALL_EXTERNAL_FONT_FAMILIES, ...families] : families
      )
    );
    if (targets.length === 0) return;

    ensurePreconnect('googleapis', 'https://fonts.googleapis.com');
    ensurePreconnect('gstatic', 'https://fonts.gstatic.com', true);

    for (const family of targets) {
      const url = buildSingleGoogleFontUrl(family);
      if (!url) continue;

      const selector = `link[${FONT_LINK_ATTR}="${CSS.escape ? CSS.escape(family) : family.replace(/"/g, '\\"')}"]`;
      if (document.querySelector(selector)) continue;

      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = url;
      link.setAttribute(FONT_LINK_ATTR, family);
      document.head.appendChild(link);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return null;
}
