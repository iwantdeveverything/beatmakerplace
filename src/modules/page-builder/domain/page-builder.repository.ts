import type { BuilderPageDocument } from './builder-page.entity';

export interface PageBuilderRepository {
  listPages(): Promise<BuilderPageDocument[]>;
  getPageBySlug(slug: string): Promise<BuilderPageDocument | null>;
  savePage(page: BuilderPageDocument): Promise<void>;
  deletePage(slug: string): Promise<void>;
}
