import type {
  BuilderPageDocument,
  BuilderPageKind,
  BuilderPageStatus,
} from '../domain/builder-page.entity';
import type { BuilderNode } from '../domain/builder-node.entity';
import { DEFAULT_BUILDER_PAGES } from '../domain/default-templates';
import type { PageBuilderRepository } from '../domain/page-builder.repository';
import { supabase } from '../../../lib/supabase';

const TABLE_NAME = 'page_builder_documents';

interface PageBuilderRow {
  slug: string;
  kind: BuilderPageKind;
  title: string;
  description: string;
  status: BuilderPageStatus;
  draft_tree: BuilderNode;
  published_tree: BuilderNode | null;
  google_fonts: string[] | null;
  created_at: string;
  updated_at: string;
}

function mapRowToDoc(row: PageBuilderRow): BuilderPageDocument {
  return {
    slug: row.slug,
    kind: row.kind,
    title: row.title,
    description: row.description ?? '',
    status: row.status,
    draftTree: row.draft_tree,
    publishedTree: row.published_tree,
    googleFonts: Array.isArray(row.google_fonts) ? row.google_fonts : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapDocToRow(doc: BuilderPageDocument): PageBuilderRow {
  return {
    slug: doc.slug,
    kind: doc.kind,
    title: doc.title,
    description: doc.description ?? '',
    status: doc.status,
    draft_tree: doc.draftTree,
    published_tree: doc.publishedTree,
    google_fonts: doc.googleFonts ?? [],
    created_at: doc.createdAt,
    updated_at: doc.updatedAt,
  };
}

function cloneDefault(page: BuilderPageDocument): BuilderPageDocument {
  return JSON.parse(JSON.stringify(page)) as BuilderPageDocument;
}

export class SupabasePageBuilderRepository implements PageBuilderRepository {
  async listPages(): Promise<BuilderPageDocument[]> {
    if (!supabase) {
      return DEFAULT_BUILDER_PAGES.map(cloneDefault);
    }

    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Error fetching page builder documents:', error);
      return DEFAULT_BUILDER_PAGES.map(cloneDefault);
    }

    const bySlug = new Map<string, BuilderPageDocument>();
    for (const row of (data ?? []) as PageBuilderRow[]) {
      bySlug.set(row.slug, mapRowToDoc(row));
    }
    for (const def of DEFAULT_BUILDER_PAGES) {
      if (!bySlug.has(def.slug)) {
        bySlug.set(def.slug, cloneDefault(def));
      }
    }
    return Array.from(bySlug.values());
  }

  async getPageBySlug(slug: string): Promise<BuilderPageDocument | null> {
    if (!supabase) {
      const def = DEFAULT_BUILDER_PAGES.find((p) => p.slug === slug);
      return def ? cloneDefault(def) : null;
    }

    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error) {
      console.error('Error fetching page builder doc:', error);
      const def = DEFAULT_BUILDER_PAGES.find((p) => p.slug === slug);
      return def ? cloneDefault(def) : null;
    }

    if (!data) {
      const def = DEFAULT_BUILDER_PAGES.find((p) => p.slug === slug);
      return def ? cloneDefault(def) : null;
    }

    return mapRowToDoc(data as PageBuilderRow);
  }

  async savePage(page: BuilderPageDocument): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase is not initialized');
    }

    const { error } = await supabase
      .from(TABLE_NAME)
      .upsert(mapDocToRow(page), { onConflict: 'slug' });

    if (error) {
      throw new Error(error.message);
    }
  }

  async deletePage(slug: string): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase is not initialized');
    }

    const { error } = await supabase
      .from(TABLE_NAME)
      .delete()
      .eq('slug', slug);

    if (error) {
      throw new Error(error.message);
    }
  }
}
