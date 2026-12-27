import {
  BuilderPageDocument,
  validateBuilderPageDocument,
} from '../domain/builder-page.entity';
import {
  createBlankCustomPage,
  getDefaultTemplateBySlug,
} from '../domain/default-templates';
import { collectFontsFromTree } from '../domain/fonts-catalog';
import { sanitizeSlug } from '../domain/builder-node.entity';
import type { PageBuilderRepository } from '../domain/page-builder.repository';

export class PageBuilderUseCases {
  constructor(private readonly repository: PageBuilderRepository) {}

  async listPages(): Promise<BuilderPageDocument[]> {
    return this.repository.listPages();
  }

  async getPageBySlug(slug: string): Promise<BuilderPageDocument | null> {
    const clean = sanitizeSlug(slug);
    if (!clean) return null;
    return this.repository.getPageBySlug(clean);
  }

  async saveDraft(doc: BuilderPageDocument): Promise<BuilderPageDocument> {
    const validation = validateBuilderPageDocument(doc);
    if (!validation.valid) {
      throw new Error(validation.error || 'Documento de página inválido.');
    }

    const updated: BuilderPageDocument = {
      ...doc,
      title: doc.title.trim(),
      googleFonts: collectFontsFromTree(doc.draftTree),
      updatedAt: new Date().toISOString(),
    };
    await this.repository.savePage(updated);
    return updated;
  }

  async publishPage(doc: BuilderPageDocument): Promise<BuilderPageDocument> {
    const validation = validateBuilderPageDocument(doc);
    if (!validation.valid) {
      throw new Error(validation.error || 'Documento de página inválido.');
    }

    const publishedTree = JSON.parse(
      JSON.stringify(doc.draftTree)
    ) as BuilderPageDocument['draftTree'];

    const updated: BuilderPageDocument = {
      ...doc,
      title: doc.title.trim(),
      status: 'published',
      publishedTree,
      googleFonts: collectFontsFromTree(publishedTree),
      updatedAt: new Date().toISOString(),
    };
    await this.repository.savePage(updated);
    return updated;
  }

  async createCustomPage(
    rawSlug: string,
    title: string
  ): Promise<BuilderPageDocument> {
    const slug = sanitizeSlug(rawSlug || title);
    if (!slug) {
      throw new Error('Ingresa un slug o nombre válido para la página.');
    }

    const reserved = new Set(['admin', 'api', 'perfil', 'privacidad', 'p']);
    if (reserved.has(slug)) {
      throw new Error(`El slug "${slug}" está reservado por el sistema.`);
    }

    const existing = await this.repository.getPageBySlug(slug);
    if (existing) {
      throw new Error(`Ya existe una página con el slug "${slug}".`);
    }

    const doc = createBlankCustomPage(slug, title);
    const validation = validateBuilderPageDocument(doc);
    if (!validation.valid) {
      throw new Error(validation.error || 'No se pudo crear la página.');
    }

    await this.repository.savePage(doc);
    return doc;
  }

  async deleteCustomPage(slug: string): Promise<void> {
    const clean = sanitizeSlug(slug);
    const existing = await this.repository.getPageBySlug(clean);
    if (!existing) {
      throw new Error('La página no existe.');
    }
    if (existing.kind !== 'custom') {
      throw new Error(
        'No se pueden eliminar páginas del sistema o partes globales.'
      );
    }
    await this.repository.deletePage(clean);
  }

  async resetToDefaultTemplate(slug: string): Promise<BuilderPageDocument> {
    const template = getDefaultTemplateBySlug(slug);
    if (!template) {
      throw new Error('Esta página no tiene una plantilla predeterminada.');
    }
    const updated: BuilderPageDocument = {
      ...template,
      updatedAt: new Date().toISOString(),
    };
    await this.repository.savePage(updated);
    return updated;
  }
}
