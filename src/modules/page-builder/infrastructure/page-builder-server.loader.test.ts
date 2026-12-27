import { describe, expect, it } from 'vitest';
import type { BuilderNode } from '../domain/builder-node.entity';
import {
  mergePublishedRowsWithDefaults,
  type PublishedPageRow,
} from './page-builder-server.loader';

describe('mergePublishedRowsWithDefaults', () => {
  it('mirrors published_tree into draftTree and never leaks extra draft fields', () => {
    const publishedNode: BuilderNode = {
      id: 'pub-root',
      type: 'container',
      name: 'Published Home',
      props: {},
      styles: { desktop: { width: '100%' } },
      children: [
        {
          id: 'pub-h1',
          type: 'heading',
          name: 'Title',
          props: { text: 'Live Storefront Title' },
          styles: { desktop: {} },
        },
      ],
    };

    const rowWithExtraDraft = {
      slug: 'home',
      kind: 'system',
      title: 'Portada Principal',
      description: 'Live description',
      status: 'published',
      published_tree: publishedNode,
      draft_tree: {
        id: 'secret-draft',
        type: 'heading',
        name: 'Draft',
        props: { text: 'SECRET UNPUBLISHED DRAFT' },
        styles: { desktop: {} },
      },
      google_fonts: ['Inter'],
      created_at: '2026-12-27T00:00:00.000Z',
      updated_at: '2026-12-27T16:00:00.000Z',
    } as PublishedPageRow & { draft_tree: BuilderNode };

    const result = mergePublishedRowsWithDefaults([rowWithExtraDraft]);
    const home = result.find((p) => p.slug === 'home');

    expect(home).toBeDefined();
    expect(home?.publishedTree?.id).toBe('pub-root');
    expect(home?.draftTree.id).toBe('pub-root');
    expect(JSON.stringify(home)).not.toContain('SECRET UNPUBLISHED DRAFT');
  });

  it('skips draft rows and rows with null published_tree and fills missing defaults', () => {
    const rows: PublishedPageRow[] = [
      {
        slug: 'promo-draft',
        kind: 'custom',
        title: 'Unpublished Promo',
        description: '',
        status: 'draft',
        published_tree: null,
        google_fonts: [],
        created_at: '2026-12-27T00:00:00.000Z',
        updated_at: '2026-12-27T16:00:00.000Z',
      },
      {
        slug: 'broken-published',
        kind: 'custom',
        title: 'Broken Published',
        description: '',
        status: 'published',
        published_tree: null,
        google_fonts: [],
        created_at: '2026-12-27T00:00:00.000Z',
        updated_at: '2026-12-27T16:00:00.000Z',
      },
    ];

    const result = mergePublishedRowsWithDefaults(rows);
    expect(result.find((p) => p.slug === 'promo-draft')).toBeUndefined();
    expect(result.find((p) => p.slug === 'broken-published')).toBeUndefined();
    expect(result.find((p) => p.slug === 'home')).toBeDefined();
    expect(result.find((p) => p.slug === 'header')).toBeDefined();
    expect(result.find((p) => p.slug === 'footer')).toBeDefined();
    expect(result.find((p) => p.slug === 'player')).toBeDefined();
  });

  it('auto-upgrades legacy bm-hero nodes inside published_tree', () => {
    const legacyHome: PublishedPageRow = {
      slug: 'home',
      kind: 'system',
      title: 'Portada Principal',
      description: '',
      status: 'published',
      published_tree: {
        id: 'root',
        type: 'container',
        name: 'Root',
        props: {},
        styles: { desktop: {} },
        children: [
          {
            id: 'legacy-hero-1',
            type: 'bm-hero',
            name: 'Hero',
            props: {
              title: 'Legacy Custom Title',
              badge: 'CUSTOM BADGE',
            },
            styles: { desktop: {} },
          },
        ],
      },
      google_fonts: [],
      created_at: '2026-12-27T00:00:00.000Z',
      updated_at: '2026-12-27T16:00:00.000Z',
    };

    const result = mergePublishedRowsWithDefaults([legacyHome]);
    const home = result.find((p) => p.slug === 'home');
    const firstChild = home?.publishedTree?.children?.[0];

    expect(firstChild?.type).toBe('section');
    expect(firstChild?.type).not.toBe('bm-hero');
    expect(firstChild?.children?.[0]?.type).toBe('hw-rack');
  });
});
