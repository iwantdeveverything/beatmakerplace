import { describe, expect, it } from 'vitest';
import type { BuilderPageDocument } from '../domain/builder-page.entity';
import { DEFAULT_BUILDER_PAGES } from '../domain/default-templates';
import type { PageBuilderRepository } from '../domain/page-builder.repository';
import { updateNodeStyle } from '../domain/tree-operations';
import { PageBuilderUseCases } from './page-builder.use-cases';

class MemoryPageBuilderRepository implements PageBuilderRepository {
  private store = new Map<string, BuilderPageDocument>(
    DEFAULT_BUILDER_PAGES.map((p) => [p.slug, JSON.parse(JSON.stringify(p))])
  );

  async listPages(): Promise<BuilderPageDocument[]> {
    return Array.from(this.store.values());
  }

  async getPageBySlug(slug: string): Promise<BuilderPageDocument | null> {
    return this.store.get(slug) ?? null;
  }

  async savePage(page: BuilderPageDocument): Promise<void> {
    this.store.set(page.slug, JSON.parse(JSON.stringify(page)));
  }

  async deletePage(slug: string): Promise<void> {
    this.store.delete(slug);
  }
}

describe('PageBuilderUseCases', () => {
  it('creates, updates draft, publishes with recomputed fonts, and deletes custom pages', async () => {
    const repo = new MemoryPageBuilderRepository();
    const useCases = new PageBuilderUseCases(repo);

    const created = await useCases.createCustomPage('Promo Verano!', 'Promo Verano');
    expect(created.slug).toBe('promo-verano');
    expect(created.status).toBe('draft');

    // Reject reserved slugs
    await expect(useCases.createCustomPage('admin', 'Admin')).rejects.toThrow();

    // Update font in draft and publish
    const nextTree = updateNodeStyle(
      created.draftTree,
      `custom-${created.slug}-heading`,
      'desktop',
      { fontFamily: 'Syne' }
    );
    const saved = await useCases.saveDraft({ ...created, draftTree: nextTree });
    expect(saved.googleFonts).toContain('Syne');
    expect(saved.status).toBe('draft');

    const published = await useCases.publishPage(saved);
    expect(published.status).toBe('published');
    expect(published.publishedTree).not.toBeNull();
    expect(published.googleFonts).toContain('Syne');

    await useCases.deleteCustomPage('promo-verano');
    expect(await useCases.getPageBySlug('promo-verano')).toBeNull();
  });

  it('refuses deleting system pages or global parts and supports template reset', async () => {
    const repo = new MemoryPageBuilderRepository();
    const useCases = new PageBuilderUseCases(repo);

    await expect(useCases.deleteCustomPage('home')).rejects.toThrow();
    await expect(useCases.deleteCustomPage('header')).rejects.toThrow();
    await expect(useCases.deleteCustomPage('player')).rejects.toThrow();

    const home = await useCases.getPageBySlug('home');
    expect(home).not.toBeNull();
    const reset = await useCases.resetToDefaultTemplate('home');
    expect(reset.slug).toBe('home');
    expect(reset.status).toBe('published');

    const resetPlayer = await useCases.resetToDefaultTemplate('player');
    expect(resetPlayer.slug).toBe('player');
    expect(resetPlayer.kind).toBe('global-part');
    expect(resetPlayer.draftTree.type).toBe('bm-player');
    expect(resetPlayer.status).toBe('published');
  });
});
