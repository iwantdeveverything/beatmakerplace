import { BuilderNode, ViewportMode } from './builder-node.entity';
import { BuilderPageDocument } from './builder-page.entity';
import { createEditableHeroTree } from './hero-preset';
import { resolveNodeProps } from './responsive';
import {
  DEFAULT_PLAYER_APPEARANCE,
  type PlayerAppearanceConfig,
  normalizePlayerAppearance,
} from '../../player/domain/player-appearance.entity';

export type HeaderPositionMode = 'sticky' | 'static' | 'overlay';

export interface HeaderScrollBehavior {
  positionMode: HeaderPositionMode;
  hideOnScroll: boolean;
  heightPx: number;
}

export function getHeaderScrollBehavior(
  tree: BuilderNode | null | undefined,
  viewport: ViewportMode = 'desktop'
): HeaderScrollBehavior {
  const defaultBehavior: HeaderScrollBehavior = {
    positionMode: 'sticky',
    hideOnScroll: false,
    heightPx: 64,
  };
  if (!tree) return defaultBehavior;
  const findNavbar = (node: BuilderNode): BuilderNode | null => {
    if (node.type === 'bm-navbar') return node;
    if (!node.children) return null;
    for (const child of node.children) {
      const found = findNavbar(child);
      if (found) return found;
    }
    return null;
  };
  const navbar = findNavbar(tree);
  if (!navbar) return defaultBehavior;
  const p = resolveNodeProps(navbar, viewport);
  const positionMode: HeaderPositionMode =
    p.positionMode === 'static' || p.positionMode === 'overlay'
      ? p.positionMode
      : 'sticky';
  const baseHeight =
    typeof p.heightPx === 'number' && Number.isFinite(p.heightPx)
      ? Math.max(48, Math.min(96, Math.round(p.heightPx)))
      : p.layout === 'compact'
        ? 54
        : 64;
  const floatingOffset =
    p.variant === 'floating' || p.variant === 'cyber' ? 14 : 0;

  return {
    positionMode,
    hideOnScroll: Boolean(p.hideOnScroll) && positionMode !== 'static',
    heightPx: baseHeight + floatingOffset,
  };
}

export function getHeaderPositionMode(
  tree: BuilderNode | null | undefined,
  viewport: ViewportMode = 'desktop'
): HeaderPositionMode {
  return getHeaderScrollBehavior(tree, viewport).positionMode;
}

export function getPlayerAppearanceFromTree(
  tree: BuilderNode | null | undefined,
  viewport: ViewportMode = 'desktop'
): PlayerAppearanceConfig {
  if (!tree) return DEFAULT_PLAYER_APPEARANCE;
  const findPlayer = (node: BuilderNode): BuilderNode | null => {
    if (node.type === 'bm-player') return node;
    if (!node.children) return null;
    for (const child of node.children) {
      const found = findPlayer(child);
      if (found) return found;
    }
    return null;
  };
  const playerNode = findPlayer(tree);
  if (!playerNode) return DEFAULT_PLAYER_APPEARANCE;
  const resolvedProps = resolveNodeProps(playerNode, viewport);
  return normalizePlayerAppearance(resolvedProps);
}

const TEMPLATE_TIMESTAMP = '2026-12-27T00:00:00.000Z';

export const DEFAULT_HOME_TEMPLATE: BuilderPageDocument = {
  slug: 'home',
  kind: 'system',
  title: 'Portada Principal',
  description: 'Página de inicio del catálogo con Hero, Beats, Licencias, FAQ y Brief.',
  status: 'published',
  googleFonts: [],
  createdAt: TEMPLATE_TIMESTAMP,
  updatedAt: TEMPLATE_TIMESTAMP,
  draftTree: {
    id: 'tpl-home-root',
    type: 'container',
    name: 'Página de Inicio',
    props: {},
    styles: {
      desktop: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0px',
        paddingBottom: '128px',
        width: '100%',
      },
    },
    children: [
      createEditableHeroTree({ idPrefix: 'tpl-home-hero' }),
      {
        id: 'tpl-home-catalog',
        type: 'bm-catalog',
        name: 'Catálogo de Beats',
        props: {
          title: 'Catálogo de Beats',
          defaultView: 'vinyl',
          showToolbar: true,
          featuredOnly: false,
          maxItems: 0,
        },
        styles: {
          desktop: { width: '100%', paddingTop: '24px' },
        },
      },
      {
        id: 'tpl-home-licenses',
        type: 'bm-licenses',
        name: 'Planes de Licencia',
        props: {
          title: 'Licencias y Derechos de Uso',
          subtitle:
            'Cada instrumental puede licenciarse según la etapa de tu proyecto. Selecciona cualquier beat del catálogo para ver su cotización exacta.',
          showComparisonTable: false,
        },
        styles: {
          desktop: { width: '100%', paddingTop: '48px' },
        },
      },
      {
        id: 'tpl-home-faq',
        type: 'bm-faq',
        name: 'Preguntas Frecuentes',
        props: {
          eyebrow: 'Resuelve tus dudas antes de grabar',
          title: 'Preguntas Frecuentes sobre Licencias y Entregas',
        },
        styles: {
          desktop: { width: '100%', paddingTop: '48px' },
        },
      },
      {
        id: 'tpl-home-brief',
        type: 'bm-brief-form',
        name: 'Encargo Personalizado',
        props: {},
        styles: {
          desktop: {
            width: '100%',
            maxWidth: '1024px',
            marginLeft: 'auto',
            marginRight: 'auto',
            paddingTop: '56px',
            paddingLeft: '16px',
            paddingRight: '16px',
          },
        },
      },
    ],
  },
  publishedTree: null,
};
DEFAULT_HOME_TEMPLATE.publishedTree = DEFAULT_HOME_TEMPLATE.draftTree;

export const DEFAULT_LICENCIAS_TEMPLATE: BuilderPageDocument = {
  slug: 'licencias',
  kind: 'system',
  title: 'Guía de Licencias',
  description: 'Comparativa completa de licencias MP3, WAV, Stems, Exclusivas y custom.',
  status: 'published',
  googleFonts: [],
  createdAt: TEMPLATE_TIMESTAMP,
  updatedAt: TEMPLATE_TIMESTAMP,
  draftTree: {
    id: 'tpl-lic-root',
    type: 'container',
    name: 'Página Licencias',
    props: {},
    styles: {
      desktop: {
        display: 'flex',
        flexDirection: 'column',
        gap: '48px',
        maxWidth: '1280px',
        width: '100%',
        marginLeft: 'auto',
        marginRight: 'auto',
        paddingTop: '48px',
        paddingBottom: '128px',
        paddingLeft: '16px',
        paddingRight: '16px',
      },
    },
    children: [
      {
        id: 'tpl-lic-header-rack',
        type: 'hw-rack',
        name: 'Encabezado Licencias',
        props: { trim: true, screws: true },
        styles: {
          desktop: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px',
            paddingTop: '40px',
            paddingBottom: '40px',
            paddingLeft: '24px',
            paddingRight: '24px',
            textAlign: 'center',
          },
        },
        children: [
          {
            id: 'tpl-lic-badge',
            type: 'badge',
            name: 'Badge Contratos',
            props: {
              text: 'Contratos Transparentes · Entrega Inmediata',
              led: 'ok',
              pulse: true,
            },
            styles: { desktop: {} },
          },
          {
            id: 'tpl-lic-title',
            type: 'heading',
            name: 'Título Licencias',
            props: { text: 'Guía Completa de Licencias Musicales', tag: 'h1' },
            styles: {
              desktop: {
                fontSize: '42px',
                fontWeight: '900',
                lineHeight: '1.1',
                textAlign: 'center',
                color: '#eef4ff',
              },
              mobile: { fontSize: '30px' },
            },
          },
          {
            id: 'tpl-lic-subtitle',
            type: 'text',
            name: 'Subtítulo Licencias',
            props: {
              text: 'Conoce en detalle los derechos de distribución, formatos de archivo y alcances comerciales que incluye cada nivel de licencia.',
            },
            styles: {
              desktop: {
                fontSize: '15px',
                maxWidth: '672px',
                textAlign: 'center',
                color: '#8ea1bd',
              },
            },
          },
        ],
      },
      {
        id: 'tpl-lic-tiers',
        type: 'bm-licenses',
        name: 'Planes & Comparativa',
        props: {
          title: 'Niveles de Licencia Activos',
          subtitle: 'Edita, agrega o elimina niveles desde el inspector del widget.',
          showComparisonTable: true,
        },
        styles: { desktop: { width: '100%' } },
      },
      {
        id: 'tpl-lic-faq',
        type: 'bm-faq',
        name: 'FAQ Legal',
        props: {
          eyebrow: 'Preguntas Frecuentes Legales y Técnicas',
          title: 'Dudas sobre Licencias y Contratos',
        },
        styles: { desktop: { width: '100%' } },
      },
      {
        id: 'tpl-lic-cta',
        type: 'hw-rack',
        name: 'Banner CTA Catálogo',
        props: { trim: true, screws: false },
        styles: {
          desktop: {
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
            paddingTop: '24px',
            paddingBottom: '24px',
            paddingLeft: '24px',
            paddingRight: '24px',
          },
        },
        children: [
          {
            id: 'tpl-lic-cta-col',
            type: 'column',
            name: 'Texto CTA',
            props: {},
            styles: { desktop: { gap: '4px' } },
            children: [
              {
                id: 'tpl-lic-cta-title',
                type: 'heading',
                name: 'Título CTA',
                props: { text: '¿Listo para elegir tu instrumental?', tag: 'h3' },
                styles: { desktop: { fontSize: '18px', fontWeight: '800' } },
              },
              {
                id: 'tpl-lic-cta-desc',
                type: 'text',
                name: 'Descripción CTA',
                props: {
                  text: 'Vuelve al catálogo, reproduce tus beats favoritos y abre el selector de licencias con un clic.',
                },
                styles: { desktop: { fontSize: '13px', color: '#8ea1bd' } },
              },
            ],
          },
          {
            id: 'tpl-lic-cta-btn',
            type: 'button',
            name: 'Botón Ir al Catálogo',
            props: { label: 'Ir al Catálogo de Beats', href: '/', variant: 'accent' },
            styles: { desktop: {} },
          },
        ],
      },
    ],
  },
  publishedTree: null,
};
DEFAULT_LICENCIAS_TEMPLATE.publishedTree = DEFAULT_LICENCIAS_TEMPLATE.draftTree;

export const DEFAULT_COMO_FUNCIONA_TEMPLATE: BuilderPageDocument = {
  slug: 'como-funciona',
  kind: 'system',
  title: 'Cómo Funciona',
  description: 'Proceso en 3 pasos, servicios de estudio y brief personalizado.',
  status: 'published',
  googleFonts: [],
  createdAt: TEMPLATE_TIMESTAMP,
  updatedAt: TEMPLATE_TIMESTAMP,
  draftTree: {
    id: 'tpl-cf-root',
    type: 'container',
    name: 'Página Cómo Funciona',
    props: {},
    styles: {
      desktop: {
        display: 'flex',
        flexDirection: 'column',
        gap: '48px',
        maxWidth: '1152px',
        width: '100%',
        marginLeft: 'auto',
        marginRight: 'auto',
        paddingTop: '48px',
        paddingBottom: '128px',
        paddingLeft: '16px',
        paddingRight: '16px',
      },
    },
    children: [
      {
        id: 'tpl-cf-hero',
        type: 'hw-rack',
        name: 'Hero Proceso',
        props: { trim: true, screws: true },
        styles: {
          desktop: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px',
            paddingTop: '40px',
            paddingBottom: '40px',
            paddingLeft: '24px',
            paddingRight: '24px',
            textAlign: 'center',
          },
        },
        children: [
          {
            id: 'tpl-cf-badge',
            type: 'badge',
            name: 'Badge Proceso',
            props: {
              text: 'Proceso de Compra y Licenciamiento Musical',
              led: 'on',
              pulse: true,
            },
            styles: { desktop: {} },
          },
          {
            id: 'tpl-cf-title',
            type: 'heading',
            name: 'Título Proceso',
            props: { text: '¿Cómo funciona el estudio?', tag: 'h1' },
            styles: {
              desktop: {
                fontSize: '42px',
                fontWeight: '900',
                lineHeight: '1.1',
                textAlign: 'center',
              },
              mobile: { fontSize: '30px' },
            },
          },
          {
            id: 'tpl-cf-sub',
            type: 'text',
            name: 'Subtítulo Proceso',
            props: {
              text: 'Trato directo con el productor: sin intermediarios, sin comisiones ocultas y con archivos de estudio listos para grabar.',
            },
            styles: {
              desktop: { fontSize: '15px', maxWidth: '640px', textAlign: 'center' },
            },
          },
        ],
      },
      {
        id: 'tpl-cf-steps',
        type: 'grid',
        name: '3 Pasos del Workflow',
        props: {},
        styles: {
          desktop: { display: 'grid', gridCols: 3, gap: '20px', width: '100%' },
          tablet: { gridCols: 2 },
          mobile: { gridCols: 1 },
        },
        children: [
          {
            id: 'tpl-cf-step-1',
            type: 'hw-rack',
            name: 'Paso 01',
            props: { trim: false, screws: false },
            styles: {
              desktop: {
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                paddingTop: '24px',
                paddingBottom: '24px',
                paddingLeft: '24px',
                paddingRight: '24px',
              },
            },
            children: [
              {
                id: 'tpl-cf-s1-b',
                type: 'badge',
                name: 'Número 01',
                props: { text: 'PASO 01', led: 'on', pulse: false },
                styles: { desktop: {} },
              },
              {
                id: 'tpl-cf-s1-h',
                type: 'heading',
                name: 'Título Paso 01',
                props: { text: 'Escucha el catálogo y arma tus favoritos', tag: 'h3' },
                styles: { desktop: { fontSize: '18px', fontWeight: '800' } },
              },
              {
                id: 'tpl-cf-s1-p',
                type: 'text',
                name: 'Texto Paso 01',
                props: {
                  text: 'Reproduce cualquier instrumental en tiempo real mientras navegas. Filtra por género, BPM o escala musical.',
                },
                styles: { desktop: { fontSize: '13px', color: '#8ea1bd' } },
              },
            ],
          },
          {
            id: 'tpl-cf-step-2',
            type: 'hw-rack',
            name: 'Paso 02',
            props: { trim: false, screws: false },
            styles: {
              desktop: {
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                paddingTop: '24px',
                paddingBottom: '24px',
                paddingLeft: '24px',
                paddingRight: '24px',
              },
            },
            children: [
              {
                id: 'tpl-cf-s2-b',
                type: 'badge',
                name: 'Número 02',
                props: { text: 'PASO 02', led: 'on', pulse: false },
                styles: { desktop: {} },
              },
              {
                id: 'tpl-cf-s2-h',
                type: 'heading',
                name: 'Título Paso 02',
                props: { text: 'Elige la licencia ideal', tag: 'h3' },
                styles: { desktop: { fontSize: '18px', fontWeight: '800' } },
              },
              {
                id: 'tpl-cf-s2-p',
                type: 'text',
                name: 'Texto Paso 02',
                props: {
                  text: 'Compara MP3, Studio WAV 24-bit, Trackout Stems o Derechos Exclusivos según la etapa de tu lanzamiento.',
                },
                styles: { desktop: { fontSize: '13px', color: '#8ea1bd' } },
              },
            ],
          },
          {
            id: 'tpl-cf-step-3',
            type: 'hw-rack',
            name: 'Paso 03',
            props: { trim: false, screws: false },
            styles: {
              desktop: {
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                paddingTop: '24px',
                paddingBottom: '24px',
                paddingLeft: '24px',
                paddingRight: '24px',
              },
            },
            children: [
              {
                id: 'tpl-cf-s3-b',
                type: 'badge',
                name: 'Número 03',
                props: { text: 'PASO 03', led: 'ok', pulse: false },
                styles: { desktop: {} },
              },
              {
                id: 'tpl-cf-s3-h',
                type: 'heading',
                name: 'Título Paso 03',
                props: { text: 'Trato directo y entrega rápida', tag: 'h3' },
                styles: { desktop: { fontSize: '18px', fontWeight: '800' } },
              },
              {
                id: 'tpl-cf-s3-p',
                type: 'text',
                name: 'Texto Paso 03',
                props: {
                  text: 'Confirma por WhatsApp con el productor, acuerda tu medio de pago y recibe los archivos sin tags más tu contrato.',
                },
                styles: { desktop: { fontSize: '13px', color: '#8ea1bd' } },
              },
            ],
          },
        ],
      },
      {
        id: 'tpl-cf-brief',
        type: 'bm-brief-form',
        name: 'Formulario Custom Beat',
        props: {},
        styles: { desktop: { width: '100%' } },
      },
    ],
  },
  publishedTree: null,
};
DEFAULT_COMO_FUNCIONA_TEMPLATE.publishedTree =
  DEFAULT_COMO_FUNCIONA_TEMPLATE.draftTree;

export const DEFAULT_HEADER_TEMPLATE: BuilderPageDocument = {
  slug: 'header',
  kind: 'global-part',
  title: 'Header / Navbar Global',
  description: 'Barra de navegación superior compartida por toda la tienda.',
  status: 'published',
  googleFonts: [],
  createdAt: TEMPLATE_TIMESTAMP,
  updatedAt: TEMPLATE_TIMESTAMP,
  draftTree: {
    id: 'tpl-header-root',
    type: 'bm-navbar',
    name: 'Navbar Global',
    props: {
      variant: 'classic',
      positionMode: 'sticky',
      hideOnScroll: false,
      layout: 'spread',
      navStyle: 'keycaps',
      heightPx: 64,
      maxWidth: '7xl',
      radius: '2xl',
      blurPx: 16,
      bgOpacity: 92,
      showTrim: true,
      showScrews: true,
      showTagline: true,
      showLinkLeds: true,
      ctaLabel: 'WhatsApp',
      ctaVariant: 'accent',
      showProfile: true,
      showAdmin: true,
      showWhatsApp: true,
      links: [
        { label: 'Catálogo', href: '/' },
        { label: 'Cómo Funciona', href: '/como-funciona' },
        { label: 'Licencias', href: '/licencias' },
        { label: 'Comunidad & Perfil', href: '/perfil' },
      ],
    },
    styles: { desktop: { width: '100%' } },
  },
  publishedTree: null,
};
DEFAULT_HEADER_TEMPLATE.publishedTree = DEFAULT_HEADER_TEMPLATE.draftTree;

export const DEFAULT_FOOTER_TEMPLATE: BuilderPageDocument = {
  slug: 'footer',
  kind: 'global-part',
  title: 'Footer Global',
  description: 'Pie de página global con columnas, legal y CTA de WhatsApp.',
  status: 'published',
  googleFonts: [],
  createdAt: TEMPLATE_TIMESTAMP,
  updatedAt: TEMPLATE_TIMESTAMP,
  draftTree: {
    id: 'tpl-footer-root',
    type: 'bm-footer',
    name: 'Footer Global',
    props: {
      statusText: 'LICENCIAS · ENTREGA DIRECTA',
      showCta: true,
    },
    styles: { desktop: { width: '100%' } },
  },
  publishedTree: null,
};
DEFAULT_FOOTER_TEMPLATE.publishedTree = DEFAULT_FOOTER_TEMPLATE.draftTree;

export const DEFAULT_PLAYER_TEMPLATE: BuilderPageDocument = {
  slug: 'player',
  kind: 'global-part',
  title: 'Reproductor Global',
  description:
    'Diseño, forma, fondo dinámico, botones, adornos y animaciones del reproductor de audio global.',
  status: 'published',
  googleFonts: [],
  createdAt: TEMPLATE_TIMESTAMP,
  updatedAt: TEMPLATE_TIMESTAMP,
  draftTree: {
    id: 'tpl-player-root',
    type: 'bm-player',
    name: 'Reproductor Global',
    props: { ...DEFAULT_PLAYER_APPEARANCE },
    styles: { desktop: { width: '100%' } },
  },
  publishedTree: null,
};
DEFAULT_PLAYER_TEMPLATE.publishedTree = DEFAULT_PLAYER_TEMPLATE.draftTree;

export const DEFAULT_BUILDER_PAGES: BuilderPageDocument[] = [
  DEFAULT_HOME_TEMPLATE,
  DEFAULT_LICENCIAS_TEMPLATE,
  DEFAULT_COMO_FUNCIONA_TEMPLATE,
  DEFAULT_HEADER_TEMPLATE,
  DEFAULT_FOOTER_TEMPLATE,
  DEFAULT_PLAYER_TEMPLATE,
];

export function getDefaultTemplateBySlug(
  slug: string
): BuilderPageDocument | null {
  const match = DEFAULT_BUILDER_PAGES.find((p) => p.slug === slug);
  if (!match) return null;
  return JSON.parse(JSON.stringify(match)) as BuilderPageDocument;
}

export function createBlankCustomPage(
  slug: string,
  title: string,
  nowIso: string = new Date().toISOString()
): BuilderPageDocument {
  const rootId = `custom-${slug}-root`;
  return {
    slug,
    kind: 'custom',
    title: title.trim(),
    description: '',
    status: 'draft',
    googleFonts: [],
    createdAt: nowIso,
    updatedAt: nowIso,
    draftTree: {
      id: rootId,
      type: 'container',
      name: title.trim(),
      props: {},
      styles: {
        desktop: {
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          maxWidth: '1280px',
          width: '100%',
          marginLeft: 'auto',
          marginRight: 'auto',
          paddingTop: '48px',
          paddingBottom: '128px',
          paddingLeft: '16px',
          paddingRight: '16px',
        },
      },
      children: [
        {
          id: `custom-${slug}-rack`,
          type: 'hw-rack',
          name: 'Hero Landing',
          props: { trim: true, screws: true },
          styles: {
            desktop: {
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px',
              paddingTop: '48px',
              paddingBottom: '48px',
              paddingLeft: '24px',
              paddingRight: '24px',
              textAlign: 'center',
            },
          },
          children: [
            {
              id: `custom-${slug}-badge`,
              type: 'badge',
              name: 'Badge Landing',
              props: { text: 'Landing Personalizada', led: 'on', pulse: true },
              styles: { desktop: {} },
            },
            {
              id: `custom-${slug}-heading`,
              type: 'heading',
              name: 'Título Principal',
              props: { text: title.trim(), tag: 'h1' },
              styles: {
                desktop: {
                  fontSize: '42px',
                  fontWeight: '900',
                  lineHeight: '1.1',
                  textAlign: 'center',
                },
                mobile: { fontSize: '30px' },
              },
            },
            {
              id: `custom-${slug}-text`,
              type: 'text',
              name: 'Descripción',
              props: {
                text: 'Arrastra bloques, imágenes, contenedores flex, licencias o módulos BeatMaker desde el panel izquierdo.',
              },
              styles: {
                desktop: {
                  fontSize: '15px',
                  maxWidth: '640px',
                  textAlign: 'center',
                  color: '#8ea1bd',
                },
              },
            },
            {
              id: `custom-${slug}-btn`,
              type: 'button',
              name: 'Botón Principal',
              props: {
                label: 'Ver Catálogo',
                href: '/',
                variant: 'accent',
              },
              styles: { desktop: {} },
            },
          ],
        },
      ],
    },
    publishedTree: null,
  };
}
