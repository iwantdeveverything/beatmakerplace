'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { BuilderPageDocument } from '../domain/builder-page.entity';
import { DEFAULT_BUILDER_PAGES } from '../domain/default-templates';
import { PageBuilderUseCases } from '../application/page-builder.use-cases';
import { getPageBuilderRepository } from '../infrastructure/page-builder-repository.factory';

interface PageBuilderContextValue {
  pages: BuilderPageDocument[];
  loading: boolean;
  getPage: (slug: string) => BuilderPageDocument | null;
  getPublishedPage: (slug: string) => BuilderPageDocument | null;
  refreshPages: () => Promise<void>;
  upsertLocalPage: (doc: BuilderPageDocument) => void;
  removeLocalPage: (slug: string) => void;
  useCases: PageBuilderUseCases;
}

const PageBuilderContext = createContext<PageBuilderContextValue | null>(null);

export function PageBuilderProvider({
  children,
  initialPages,
  initialSource = 'fallback',
}: {
  children: React.ReactNode;
  initialPages?: BuilderPageDocument[];
  initialSource?: 'supabase' | 'fallback';
}) {
  const useCases = useMemo(
    () => new PageBuilderUseCases(getPageBuilderRepository()),
    []
  );
  const [pages, setPages] = useState<BuilderPageDocument[]>(() =>
    initialPages && initialPages.length > 0 ? initialPages : DEFAULT_BUILDER_PAGES
  );
  const [loading, setLoading] = useState<boolean>(initialSource !== 'supabase');

  const refreshPages = useCallback(async () => {
    try {
      const loaded = await useCases.listPages();
      if (loaded.length > 0) {
        setPages(loaded);
      }
    } catch (err) {
      console.error('Failed to load page builder documents:', err);
    } finally {
      setLoading(false);
    }
  }, [useCases]);

  useEffect(() => {
    if (initialSource === 'supabase') return;
    let active = true;
    useCases
      .listPages()
      .then((loaded) => {
        if (!active) return;
        if (loaded.length > 0) {
          setPages(loaded);
        }
      })
      .catch((err) => {
        console.error('Failed to load page builder documents:', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [useCases, initialSource]);

  const getPage = useCallback(
    (slug: string) => pages.find((p) => p.slug === slug) ?? null,
    [pages]
  );

  const getPublishedPage = useCallback(
    (slug: string) => {
      const found = pages.find((p) => p.slug === slug);
      if (!found || found.status !== 'published' || !found.publishedTree) {
        return null;
      }
      return found;
    },
    [pages]
  );

  const upsertLocalPage = useCallback((doc: BuilderPageDocument) => {
    setPages((prev) => {
      const idx = prev.findIndex((p) => p.slug === doc.slug);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = doc;
        return next;
      }
      return [...prev, doc];
    });
  }, []);

  const removeLocalPage = useCallback((slug: string) => {
    setPages((prev) => prev.filter((p) => p.slug !== slug));
  }, []);

  const value = useMemo<PageBuilderContextValue>(
    () => ({
      pages,
      loading,
      getPage,
      getPublishedPage,
      refreshPages,
      upsertLocalPage,
      removeLocalPage,
      useCases,
    }),
    [
      pages,
      loading,
      getPage,
      getPublishedPage,
      refreshPages,
      upsertLocalPage,
      removeLocalPage,
      useCases,
    ]
  );

  return (
    <PageBuilderContext.Provider value={value}>
      {children}
    </PageBuilderContext.Provider>
  );
}

export function usePageBuilder(): PageBuilderContextValue {
  const ctx = useContext(PageBuilderContext);
  if (!ctx) {
    throw new Error('usePageBuilder must be used within PageBuilderProvider');
  }
  return ctx;
}
