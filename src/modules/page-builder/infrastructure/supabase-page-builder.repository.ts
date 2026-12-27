import type {
  BuilderPageDocument,
  BuilderPageKind,
  BuilderPageStatus,
} from '../domain/builder-page.entity';
import type { BuilderNode } from '../domain/builder-node.entity';
import { DEFAULT_BUILDER_PAGES } from '../domain/default-templates';
import { upgradeLegacyDocument } from '../domain/hero-preset';
import type { PageBuilderRepository } from '../domain/page-builder.repository';
import { LocalPageBuilderRepository } from './local-page-builder.repository';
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
  return upgradeLegacyDocument({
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
  });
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

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === 'PGRST205' || error.code === '42P01';
}

export class SupabasePageBuilderRepository implements PageBuilderRepository {
  private readonly fallback = new LocalPageBuilderRepository();
  private warnedMissingTable = false;

  private warnFallbackOnce() {
    if (this.warnedMissingTable) return;
    this.warnedMissingTable = true;
    console.warn(
      'Table public.page_builder_documents is missing in Supabase; falling back to local storage until migration is applied.'
    );
  }

  async listPages(): Promise<BuilderPageDocument[]> {
    if (!supabase) {
      return this.fallback.listPages();
    }

    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) {
      if (isMissingTableError(error)) {
        this.warnFallbackOnce();
        return this.fallback.listPages();
      }
      console.warn('Could not fetch page builder documents:', error.message);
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
      return this.fallback.getPageBySlug(slug);
    }

    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error) {
      if (isMissingTableError(error)) {
        this.warnFallbackOnce();
        return this.fallback.getPageBySlug(slug);
      }
      console.warn('Could not fetch page builder document:', error.message);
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
      await this.fallback.savePage(page);
      return;
    }

    const { error } = await supabase
      .from(TABLE_NAME)
      .upsert(mapDocToRow(page), { onConflict: 'slug' });

    if (error) {
      if (isMissingTableError(error)) {
        this.warnFallbackOnce();
        await this.fallback.savePage(page);
        return;
      }
      throw new Error(error.message);
    }
  }

  async deletePage(slug: string): Promise<void> {
    if (!supabase) {
      await this.fallback.deletePage(slug);
      return;
    }

    const { error } = await supabase
      .from(TABLE_NAME)
      .delete()
      .eq('slug', slug);

    if (error) {
      if (isMissingTableError(error)) {
        this.warnFallbackOnce();
        await this.fallback.deletePage(slug);
        return;
      }
      throw new Error(error.message);
    }
  }
}
