import { BuilderNode, sanitizeSlug } from './builder-node.entity';

export type BuilderPageKind = 'system' | 'global-part' | 'custom';
export type BuilderPageStatus = 'draft' | 'published';

export interface BuilderPageDocument {
  slug: string;
  kind: BuilderPageKind;
  title: string;
  description: string;
  status: BuilderPageStatus;
  draftTree: BuilderNode;
  publishedTree: BuilderNode | null;
  googleFonts: string[];
  createdAt: string;
  updatedAt: string;
}

export const SYSTEM_PAGE_SLUGS = ['home', 'licencias', 'como-funciona'] as const;
export const GLOBAL_PART_SLUGS = ['header', 'footer', 'player'] as const;

export function getPageLiveHref(doc: Pick<BuilderPageDocument, 'slug' | 'kind'>): string {
  if (doc.kind === 'global-part') return '/';
  if (doc.slug === 'home') return '/';
  if (doc.kind === 'system') return `/${doc.slug}`;
  return `/p/${doc.slug}`;
}

export function validateBuilderPageDocument(
  doc: Partial<BuilderPageDocument>
): { valid: boolean; error?: string } {
  if (!doc.slug || typeof doc.slug !== 'string') {
    return { valid: false, error: 'El slug de la página es obligatorio.' };
  }
  const cleanSlug = sanitizeSlug(doc.slug);
  if (cleanSlug !== doc.slug || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(cleanSlug)) {
    return {
      valid: false,
      error:
        'El slug solo puede contener letras minúsculas, números y guiones (máximo 80 caracteres).',
    };
  }
  if (!doc.title || doc.title.trim().length === 0) {
    return { valid: false, error: 'El título de la página es obligatorio.' };
  }
  if (doc.title.trim().length > 140) {
    return {
      valid: false,
      error: 'El título no puede superar los 140 caracteres.',
    };
  }
  if (doc.description && doc.description.length > 400) {
    return {
      valid: false,
      error: 'La descripción no puede superar los 400 caracteres.',
    };
  }
  if (doc.kind !== 'system' && doc.kind !== 'global-part' && doc.kind !== 'custom') {
    return { valid: false, error: 'Tipo de página inválido.' };
  }
  if (!doc.draftTree || typeof doc.draftTree !== 'object' || !doc.draftTree.id) {
    return { valid: false, error: 'El árbol de contenido (draftTree) es inválido.' };
  }

  return { valid: true };
}
