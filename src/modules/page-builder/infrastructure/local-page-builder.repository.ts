import type { BuilderPageDocument } from '../domain/builder-page.entity';
import { DEFAULT_BUILDER_PAGES } from '../domain/default-templates';
import { upgradeLegacyDocument } from '../domain/hero-preset';
import type { PageBuilderRepository } from '../domain/page-builder.repository';

const STORAGE_KEY = 'beatmakerplace_page_builder_docs_v1';

function clonePage(page: BuilderPageDocument): BuilderPageDocument {
  return JSON.parse(JSON.stringify(page)) as BuilderPageDocument;
}

function mergeWithDefaults(stored: BuilderPageDocument[]): BuilderPageDocument[] {
  const bySlug = new Map<string, BuilderPageDocument>();
  for (const page of stored) {
    if (page && typeof page.slug === 'string') {
      bySlug.set(page.slug, page);
    }
  }
  for (const def of DEFAULT_BUILDER_PAGES) {
    if (!bySlug.has(def.slug)) {
      bySlug.set(def.slug, clonePage(def));
    }
  }
  return Array.from(bySlug.values());
}

export class LocalPageBuilderRepository implements PageBuilderRepository {
  private readAll(): BuilderPageDocument[] {
    if (typeof window === 'undefined') {
      return DEFAULT_BUILDER_PAGES.map(clonePage);
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_BUILDER_PAGES.map(clonePage);
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return DEFAULT_BUILDER_PAGES.map(clonePage);
      return mergeWithDefaults(parsed as BuilderPageDocument[]).map(
        upgradeLegacyDocument
      );
    } catch {
      return DEFAULT_BUILDER_PAGES.map(clonePage);
    }
  }

  private writeAll(pages: BuilderPageDocument[]): void {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pages));
  }

  async listPages(): Promise<BuilderPageDocument[]> {
    return this.readAll();
  }

  async getPageBySlug(slug: string): Promise<BuilderPageDocument | null> {
    return this.readAll().find((p) => p.slug === slug) ?? null;
  }

  async savePage(page: BuilderPageDocument): Promise<void> {
    const pages = this.readAll();
    const idx = pages.findIndex((p) => p.slug === page.slug);
    const cloned = clonePage(page);
    if (idx >= 0) {
      pages[idx] = cloned;
    } else {
      pages.push(cloned);
    }
    this.writeAll(pages);
  }

  async deletePage(slug: string): Promise<void> {
    const pages = this.readAll().filter((p) => p.slug !== slug);
    this.writeAll(pages);
  }
}
