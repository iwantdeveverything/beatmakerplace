import { createClient } from '@supabase/supabase-js';
import { cacheLife, cacheTag } from 'next/cache';
import { resolveEnvConfig } from '../../../lib/env';
import type { BuilderNode } from '../domain/builder-node.entity';
import type {
  BuilderPageDocument,
  BuilderPageKind,
  BuilderPageStatus,
} from '../domain/builder-page.entity';
import { DEFAULT_BUILDER_PAGES } from '../domain/default-templates';
import { upgradeLegacyDocument } from '../domain/hero-preset';

export const PAGE_BUILDER_CACHE_TAG = 'page-builder';

const TABLE_NAME = 'page_builder_documents';
const PUBLIC_SELECT_COLUMNS =
  'slug, kind, title, description, status, published_tree, google_fonts, created_at, updated_at';

export interface PublishedPageRow {
  slug: string;
  kind: BuilderPageKind;
  title: string;
  description: string | null;
  status: BuilderPageStatus;
  published_tree: BuilderNode | null;
  google_fonts: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface ServerPreloadedPagesResult {
  pages: BuilderPageDocument[];
  source: 'supabase' | 'fallback';
}

function cloneDefault(page: BuilderPageDocument): BuilderPageDocument {
  return JSON.parse(JSON.stringify(page)) as BuilderPageDocument;
}

export function mergePublishedRowsWithDefaults(
  rows: PublishedPageRow[]
): BuilderPageDocument[] {
  const bySlug = new Map<string, BuilderPageDocument>();

  for (const row of rows) {
    if (row.status !== 'published' || !row.published_tree) continue;

    // Intentionally mirror published_tree into draftTree so unpublished drafts
    // are never queried or serialized in public SSR HTML / RSC payloads.
    const publishedClone = JSON.parse(
      JSON.stringify(row.published_tree)
    ) as BuilderNode;

    const doc = upgradeLegacyDocument({
      slug: row.slug,
      kind: row.kind,
      title: row.title,
      description: row.description ?? '',
      status: 'published',
      draftTree: publishedClone,
      publishedTree: publishedClone,
      googleFonts: Array.isArray(row.google_fonts) ? row.google_fonts : [],
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    });

    bySlug.set(doc.slug, doc);
  }

  for (const def of DEFAULT_BUILDER_PAGES) {
    if (!bySlug.has(def.slug)) {
      bySlug.set(def.slug, cloneDefault(def));
    }
  }

  return Array.from(bySlug.values());
}

export async function loadCachedPublishedPages(): Promise<ServerPreloadedPagesResult> {
  'use cache';
  cacheTag(PAGE_BUILDER_CACHE_TAG);

  const env = resolveEnvConfig({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_DEFAULT_WHATSAPP: process.env.NEXT_PUBLIC_DEFAULT_WHATSAPP,
    NEXT_PUBLIC_DEFAULT_BRAND_NAME: process.env.NEXT_PUBLIC_DEFAULT_BRAND_NAME,
  });

  if (!env.isSupabaseConfigured) {
    cacheLife('seconds');
    return {
      pages: DEFAULT_BUILDER_PAGES.map(cloneDefault),
      source: 'fallback',
    };
  }

  try {
    const client = createClient(
      env.supabase.url,
      env.supabase.publishableKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    const { data, error } = await client
      .from(TABLE_NAME)
      .select(PUBLIC_SELECT_COLUMNS)
      .eq('status', 'published')
      .order('updated_at', { ascending: false });

    if (error) {
      if (error.code === 'PGRST205' || error.code === '42P01') {
        console.warn(
          'Table public.page_builder_documents is missing in Supabase; serving default templates.'
        );
      } else {
        console.warn(
          'Failed to preload published page builder documents:',
          error.message
        );
      }
      cacheLife('seconds');
      return {
        pages: DEFAULT_BUILDER_PAGES.map(cloneDefault),
        source: 'fallback',
      };
    }

    cacheLife('hours');
    return {
      pages: mergePublishedRowsWithDefaults((data ?? []) as PublishedPageRow[]),
      source: 'supabase',
    };
  } catch (err) {
    console.warn(
      'Unexpected error preloading page builder documents:',
      err instanceof Error ? err.message : 'unknown error'
    );
    cacheLife('seconds');
    return {
      pages: DEFAULT_BUILDER_PAGES.map(cloneDefault),
      source: 'fallback',
    };
  }
}
