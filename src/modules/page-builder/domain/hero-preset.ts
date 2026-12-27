import type { BuilderNode } from './builder-node.entity';
import type { BuilderPageDocument } from './builder-page.entity';

export interface EditableHeroOptions {
  idPrefix?: string;
  idGen?: () => string;
  showSearch?: boolean;
  showGenres?: boolean;
  showTempo?: boolean;
  showVuMeters?: boolean;
}

/**
 * Creates a modular, 100% Elementor-style editable Hero tree.
 * Deterministic when `idPrefix` is provided (no Date.now()/Math.random()).
 */
export function createEditableHeroTree(
  options: EditableHeroOptions = {}
): BuilderNode {
  const showSearch = options.showSearch !== false;
  const showGenres = options.showGenres !== false;
  const showTempo = options.showTempo !== false;
  const showVuMeters = options.showVuMeters !== false;

  const makeId = (suffix: string): string => {
    if (options.idGen) return options.idGen();
    const prefix = options.idPrefix || 'hero';
    return `${prefix}-${suffix}`;
  };

  const leftChildren: BuilderNode[] = [
    {
      id: makeId('badge'),
      type: 'badge',
      name: 'Badge Hero',
      props: {
        text: 'Catálogo oficial de estudio · Entrega directa sin comisiones',
        led: 'on',
        pulse: true,
      },
      styles: { desktop: {} },
    },
    {
      id: makeId('title'),
      type: 'heading',
      name: 'Título Hero',
      props: {
        text: 'Encuentra el sonido definitivo para tu próximo lanzamiento',
        tag: 'h1',
      },
      styles: {
        desktop: {
          fontSize: '48px',
          fontWeight: '900',
          lineHeight: '1.08',
          color: '#eef4ff',
        },
        tablet: { fontSize: '38px' },
        mobile: { fontSize: '30px' },
      },
    },
    {
      id: makeId('subtitle'),
      type: 'text',
      name: 'Subtítulo Hero',
      props: {
        text: 'Escucha cada instrumental en tiempo real, compara licencias MP3, WAV, Trackout Stems o Exclusivas y cierra tu compra directamente con el productor por WhatsApp.',
      },
      styles: {
        desktop: {
          fontSize: '16px',
          lineHeight: '1.6',
          maxWidth: '640px',
          color: '#8ea1bd',
        },
        mobile: { fontSize: '14px' },
      },
    },
  ];

  if (showSearch || showGenres || showTempo) {
    leftChildren.push({
      id: makeId('filters'),
      type: 'bm-search-filters',
      name: 'Buscador & Filtros',
      props: {
        showSearch,
        showGenres,
        showTempo,
        placeholder:
          'Buscar por título, tag, tonalidad o BPM (ej: Trap, 140, Cm)...',
        genresLabel: 'Banco de Géneros',
        tempoLabel: 'Tempo',
      },
      styles: { desktop: { width: '100%' } },
    });
  }

  const rowChildren: BuilderNode[] = [
    {
      id: makeId('col-left'),
      type: 'column',
      name: 'Columna Izquierda (Contenido)',
      props: {},
      styles: {
        desktop: {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: '16px',
          flex: showVuMeters ? '1.35 1 0%' : '1 1 0%',
          minWidth: '0px',
        },
        tablet: {
          flex: 'none',
          width: '100%',
        },
      },
      children: leftChildren,
    },
  ];

  if (showVuMeters) {
    rowChildren.push({
      id: makeId('col-right'),
      type: 'column',
      name: 'Columna Derecha (Monitor VU)',
      props: {},
      styles: {
        desktop: {
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          flex: '1 1 0%',
          minWidth: '0px',
        },
        tablet: {
          flex: 'none',
          width: '100%',
        },
      },
      children: [
        {
          id: makeId('vu'),
          type: 'bm-vu-monitor',
          name: 'Monitor VU Master Bus',
          props: {
            busLabel: 'Master Output Bus',
            idleTitle: 'READY FOR AUDITION',
            idleSubtitle: '',
            showPeakBars: true,
            showReadout: true,
          },
          styles: { desktop: { width: '100%' } },
        },
      ],
    });
  }

  return {
    id: makeId('section'),
    type: 'section',
    name: 'Sección Hero',
    props: { maxWidth: '7xl' },
    styles: {
      desktop: {
        width: '100%',
        maxWidth: '1280px',
        marginLeft: 'auto',
        marginRight: 'auto',
        paddingTop: '32px',
        paddingLeft: '24px',
        paddingRight: '24px',
      },
      mobile: {
        paddingTop: '24px',
        paddingLeft: '16px',
        paddingRight: '16px',
      },
    },
    children: [
      {
        id: makeId('rack'),
        type: 'hw-rack',
        name: 'Rack Hero',
        props: { trim: true, screws: true },
        styles: { desktop: { width: '100%' } },
        children: [
          {
            id: makeId('row'),
            type: 'row',
            name: 'Layout Hero (Fila / Columna)',
            props: {},
            styles: {
              desktop: {
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'nowrap',
                alignItems: 'center',
                gap: '32px',
                width: '100%',
                paddingTop: '32px',
                paddingBottom: '32px',
                paddingLeft: '32px',
                paddingRight: '32px',
              },
              tablet: {
                flexDirection: 'column',
                alignItems: 'stretch',
                gap: '24px',
                paddingTop: '24px',
                paddingBottom: '24px',
                paddingLeft: '24px',
                paddingRight: '24px',
              },
              mobile: {
                flexDirection: 'column',
                alignItems: 'stretch',
                gap: '20px',
                paddingTop: '20px',
                paddingBottom: '20px',
                paddingLeft: '20px',
                paddingRight: '20px',
              },
            },
            children: rowChildren,
          },
        ],
      },
    ],
  };
}

/**
 * Recursively upgrades legacy monolithic `bm-hero` nodes into editable atomic Hero trees,
 * preserving outer motion, visibility, hidden, and locked flags.
 */
export function upgradeLegacyHeroNodes(node: BuilderNode): BuilderNode {
  if (node.type === 'bm-hero') {
    const upgraded = createEditableHeroTree({
      idPrefix: node.id,
      showSearch: node.props?.showSearch !== false,
      showGenres: node.props?.showGenres !== false,
      showTempo: node.props?.showTempo !== false,
      showVuMeters: node.props?.showVuMeters !== false,
    });
    return {
      ...upgraded,
      motion: node.motion,
      visibility: node.visibility,
      hidden: node.hidden,
      locked: node.locked,
    };
  }

  if (!node.children || node.children.length === 0) {
    return node;
  }

  let changed = false;
  const nextChildren = node.children.map((child) => {
    const next = upgradeLegacyHeroNodes(child);
    if (next !== child) changed = true;
    return next;
  });

  return changed ? { ...node, children: nextChildren } : node;
}

export function upgradeLegacyDocument(
  doc: BuilderPageDocument
): BuilderPageDocument {
  const nextDraft = upgradeLegacyHeroNodes(doc.draftTree);
  const nextPublished = doc.publishedTree
    ? upgradeLegacyHeroNodes(doc.publishedTree)
    : null;

  if (nextDraft === doc.draftTree && nextPublished === doc.publishedTree) {
    return doc;
  }

  return {
    ...doc,
    draftTree: nextDraft,
    publishedTree: nextPublished,
  };
}
