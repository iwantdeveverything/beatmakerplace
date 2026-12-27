import {
  BuilderNode,
  BuilderNodeType,
  MotionSpec,
  StyleProperties,
  ViewportMode,
  VisibilitySpec,
  isContainerNodeType,
} from './builder-node.entity';
import { createEditableHeroTree } from './hero-preset';

export type NodeIdGenerator = () => string;

let fallbackCounter = 0;
export const defaultIdGenerator: NodeIdGenerator = () => {
  fallbackCounter += 1;
  return `n-${Date.now().toString(36)}-${fallbackCounter.toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
};

export interface WidgetMeta {
  type: BuilderNodeType;
  label: string;
  category: 'layout' | 'atomic' | 'beatmaker' | 'theme';
  description: string;
  isContainer: boolean;
}

export const WIDGET_CATALOG: WidgetMeta[] = [
  // Layout & Containers
  {
    type: 'section',
    label: 'Sección',
    category: 'layout',
    description: 'Bloque de ancho completo para organizar filas',
    isContainer: true,
  },
  {
    type: 'container',
    label: 'Contenedor Flex',
    category: 'layout',
    description: 'Caja flexible horizontal o vertical con gap',
    isContainer: true,
  },
  {
    type: 'row',
    label: 'Fila (Row)',
    category: 'layout',
    description: 'Alineación horizontal adaptable en columnas',
    isContainer: true,
  },
  {
    type: 'column',
    label: 'Columna',
    category: 'layout',
    description: 'Apilamiento vertical de elementos',
    isContainer: true,
  },
  {
    type: 'grid',
    label: 'Cuadrícula (Grid)',
    category: 'layout',
    description: 'Rejilla responsive de 1 a 6 columnas',
    isContainer: true,
  },
  {
    type: 'hw-rack',
    label: 'Rack Hardware',
    category: 'layout',
    description: 'Panel skeuomorphic Analog Synth con tornillos',
    isContainer: true,
  },
  // Atomic Primitives
  {
    type: 'heading',
    label: 'Título',
    category: 'atomic',
    description: 'Encabezado editable H1–H6 con fuentes Google',
    isContainer: false,
  },
  {
    type: 'text',
    label: 'Texto / Párrafo',
    category: 'atomic',
    description: 'Bloque de texto editorial editable en línea',
    isContainer: false,
  },
  {
    type: 'badge',
    label: 'Badge OLED',
    category: 'atomic',
    description: 'Etiqueta luminosa con LED de estado',
    isContainer: false,
  },
  {
    type: 'button',
    label: 'Botón',
    category: 'atomic',
    description: 'Botón keycap con enlace o WhatsApp',
    isContainer: false,
  },
  {
    type: 'image',
    label: 'Imagen',
    category: 'atomic',
    description: 'URL externa HTTPS o carga local segura',
    isContainer: false,
  },
  {
    type: 'video',
    label: 'Video YouTube',
    category: 'atomic',
    description: 'Embed seguro responsivo de YouTube',
    isContainer: false,
  },
  {
    type: 'divider',
    label: 'Divisor',
    category: 'atomic',
    description: 'Línea divisoria o riel de neón Synth',
    isContainer: false,
  },
  {
    type: 'spacer',
    label: 'Espaciador',
    category: 'atomic',
    description: 'Separación vertical controlada',
    isContainer: false,
  },
  // Live BeatMaker SaaS Widgets
  {
    type: 'bm-hero',
    label: 'Hero Editable',
    category: 'beatmaker',
    description: 'Inserta una sección Hero modular con textos, buscador y VU editables',
    isContainer: false,
  },
  {
    type: 'bm-search-filters',
    label: 'Buscador & Filtros',
    category: 'beatmaker',
    description: 'Barra de búsqueda, banco de géneros y filtro de BPM en vivo',
    isContainer: false,
  },
  {
    type: 'bm-vu-monitor',
    label: 'Monitor VU Master',
    category: 'beatmaker',
    description: 'Doble vúmetro analógico, barras peak y readout OLED en vivo',
    isContainer: false,
  },
  {
    type: 'bm-catalog',
    label: 'Catálogo de Beats',
    category: 'beatmaker',
    description: 'Grilla de vinilos y vista rack en vivo',
    isContainer: false,
  },
  {
    type: 'bm-licenses',
    label: 'Planes de Licencia',
    category: 'beatmaker',
    description: 'CRUD vivo de licencias + tabla comparativa',
    isContainer: false,
  },
  {
    type: 'bm-faq',
    label: 'Preguntas Frecuentes',
    category: 'beatmaker',
    description: 'Acordeón o tarjetas FAQ editables',
    isContainer: false,
  },
  {
    type: 'bm-brief-form',
    label: 'Formulario Custom Beat',
    category: 'beatmaker',
    description: 'Brief con Turnstile y salida a WhatsApp',
    isContainer: false,
  },
  // Global Theme Parts
  {
    type: 'bm-navbar',
    label: 'Navbar / Header',
    category: 'theme',
    description: 'Barra superior global con enlaces editables',
    isContainer: false,
  },
  {
    type: 'bm-footer',
    label: 'Footer Global',
    category: 'theme',
    description: 'Pie de página con columnas, legal y CTA',
    isContainer: false,
  },
];

export function getWidgetMeta(type: BuilderNodeType): WidgetMeta {
  return (
    WIDGET_CATALOG.find((w) => w.type === type) ?? {
      type,
      label: type,
      category: 'atomic',
      description: '',
      isContainer: isContainerNodeType(type),
    }
  );
}

export function createDefaultNode(
  type: BuilderNodeType,
  idGen: NodeIdGenerator = defaultIdGenerator
): BuilderNode {
  const id = idGen();
  const base = {
    id,
    type,
    styles: { desktop: {} },
  };

  switch (type) {
    case 'section':
      return {
        ...base,
        name: 'Sección',
        props: { maxWidth: '7xl' },
        styles: {
          desktop: {
            width: '100%',
            paddingTop: '40px',
            paddingBottom: '40px',
            paddingLeft: '16px',
            paddingRight: '16px',
          },
        },
        children: [],
      };
    case 'container':
      return {
        ...base,
        name: 'Contenedor Flex',
        props: {},
        styles: {
          desktop: {
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            paddingTop: '16px',
            paddingBottom: '16px',
            paddingLeft: '16px',
            paddingRight: '16px',
          },
        },
        children: [],
      };
    case 'row':
      return {
        ...base,
        name: 'Fila',
        props: {},
        styles: {
          desktop: {
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: '20px',
            alignItems: 'stretch',
            width: '100%',
          },
          mobile: {
            flexDirection: 'column',
          },
        },
        children: [],
      };
    case 'column':
      return {
        ...base,
        name: 'Columna',
        props: {},
        styles: {
          desktop: {
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            width: '100%',
          },
        },
        children: [],
      };
    case 'grid':
      return {
        ...base,
        name: 'Cuadrícula',
        props: {},
        styles: {
          desktop: {
            display: 'grid',
            gridCols: 3,
            gap: '20px',
            width: '100%',
          },
          tablet: { gridCols: 2 },
          mobile: { gridCols: 1 },
        },
        children: [],
      };
    case 'hw-rack':
      return {
        ...base,
        name: 'Rack Hardware',
        props: { trim: true, screws: true },
        styles: {
          desktop: {
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            paddingTop: '28px',
            paddingBottom: '28px',
            paddingLeft: '28px',
            paddingRight: '28px',
            borderRadius: '16px',
          },
        },
        children: [],
      };
    case 'heading':
      return {
        ...base,
        name: 'Título',
        props: { text: 'Nuevo encabezado de estudio', tag: 'h2' },
        styles: {
          desktop: {
            fontSize: '32px',
            fontWeight: '900',
            lineHeight: '1.15',
            color: '#eef4ff',
          },
        },
      };
    case 'text':
      return {
        ...base,
        name: 'Texto',
        props: {
          text: 'Haz doble clic para editar este texto y personalizar fuente, color, espaciado y animaciones.',
        },
        styles: {
          desktop: {
            fontSize: '15px',
            lineHeight: '1.6',
            color: '#8ea1bd',
          },
        },
      };
    case 'badge':
      return {
        ...base,
        name: 'Badge OLED',
        props: { text: 'Nuevo Lanzamiento', led: 'on', pulse: true },
        styles: { desktop: {} },
      };
    case 'button':
      return {
        ...base,
        name: 'Botón',
        props: {
          label: 'Explorar Catálogo',
          href: '/',
          variant: 'accent',
          openInNewTab: false,
        },
        styles: { desktop: {} },
      };
    case 'image':
      return {
        ...base,
        name: 'Imagen',
        props: {
          src: '',
          alt: 'Imagen de estudio',
          objectFit: 'cover',
          aspectRatio: '16/9',
          caption: '',
        },
        styles: {
          desktop: {
            width: '100%',
            borderRadius: '16px',
          },
        },
      };
    case 'video':
      return {
        ...base,
        name: 'Video YouTube',
        props: {
          youtubeUrl: '',
          title: 'Video de estudio',
        },
        styles: {
          desktop: {
            width: '100%',
            borderRadius: '16px',
          },
        },
      };
    case 'divider':
      return {
        ...base,
        name: 'Divisor',
        props: { variant: 'trim' },
        styles: {
          desktop: {
            width: '100%',
            marginTop: '16px',
            marginBottom: '16px',
          },
        },
      };
    case 'spacer':
      return {
        ...base,
        name: 'Espaciador',
        props: { heightPx: 48 },
        styles: { desktop: { width: '100%' } },
      };
    case 'bm-navbar':
      return {
        ...base,
        name: 'Navbar Global',
        props: {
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
      };
    case 'bm-hero':
      return createEditableHeroTree({ idGen });
    case 'bm-search-filters':
      return {
        ...base,
        name: 'Buscador & Filtros',
        props: {
          showSearch: true,
          showGenres: true,
          showTempo: true,
          placeholder:
            'Buscar por título, tag, tonalidad o BPM (ej: Trap, 140, Cm)...',
          genresLabel: 'Banco de Géneros',
          tempoLabel: 'Tempo',
        },
        styles: { desktop: { width: '100%' } },
      };
    case 'bm-vu-monitor':
      return {
        ...base,
        name: 'Monitor VU Master Bus',
        props: {
          busLabel: 'Master Output Bus',
          idleTitle: 'READY FOR AUDITION',
          idleSubtitle: '',
          showPeakBars: true,
          showReadout: true,
        },
        styles: { desktop: { width: '100%' } },
      };
    case 'bm-catalog':
      return {
        ...base,
        name: 'Catálogo de Beats',
        props: {
          title: 'Catálogo de Beats',
          defaultView: 'vinyl',
          showToolbar: true,
          featuredOnly: false,
          maxItems: 0,
        },
        styles: { desktop: { width: '100%' } },
      };
    case 'bm-licenses':
      return {
        ...base,
        name: 'Planes de Licencia',
        props: {
          title: 'Licencias y Derechos de Uso',
          subtitle:
            'Cada instrumental puede licenciarse según la etapa de tu proyecto.',
          showComparisonTable: false,
        },
        styles: { desktop: { width: '100%' } },
      };
    case 'bm-faq':
      return {
        ...base,
        name: 'Preguntas Frecuentes',
        props: {
          eyebrow: 'Resuelve tus dudas antes de grabar',
          title: 'Preguntas Frecuentes sobre Licencias y Entregas',
        },
        styles: { desktop: { width: '100%' } },
      };
    case 'bm-brief-form':
      return {
        ...base,
        name: 'Brief Custom Beat',
        props: {},
        styles: { desktop: { width: '100%' } },
      };
    case 'bm-footer':
      return {
        ...base,
        name: 'Footer Global',
        props: {
          statusText: 'LICENCIAS · ENTREGA DIRECTA',
          showCta: true,
        },
        styles: { desktop: { width: '100%' } },
      };
  }
}

export function findNodeById(
  root: BuilderNode,
  targetId: string
): BuilderNode | null {
  if (root.id === targetId) return root;
  if (!root.children) return null;
  for (const child of root.children) {
    const found = findNodeById(child, targetId);
    if (found) return found;
  }
  return null;
}

export function findParentNode(
  root: BuilderNode,
  targetId: string
): { parent: BuilderNode; index: number } | null {
  if (!root.children) return null;
  for (let i = 0; i < root.children.length; i += 1) {
    const child = root.children[i];
    if (child.id === targetId) {
      return { parent: root, index: i };
    }
    const deeper = findParentNode(child, targetId);
    if (deeper) return deeper;
  }
  return null;
}

export function isDescendant(
  root: BuilderNode,
  potentialAncestorId: string,
  targetId: string
): boolean {
  if (potentialAncestorId === targetId) return true;
  const ancestor = findNodeById(root, potentialAncestorId);
  if (!ancestor || !ancestor.children) return false;
  return Boolean(findNodeById(ancestor, targetId));
}

function mapNode(
  root: BuilderNode,
  targetId: string,
  updater: (node: BuilderNode) => BuilderNode
): BuilderNode {
  if (root.id === targetId) {
    return updater(root);
  }
  if (!root.children || root.children.length === 0) {
    return root;
  }
  let changed = false;
  const nextChildren = root.children.map((child) => {
    const updated = mapNode(child, targetId, updater);
    if (updated !== child) changed = true;
    return updated;
  });
  return changed ? { ...root, children: nextChildren } : root;
}

export function cloneNodeWithNewIds(
  node: BuilderNode,
  idGen: NodeIdGenerator = defaultIdGenerator
): BuilderNode {
  return {
    ...node,
    id: idGen(),
    props: { ...node.props },
    styles: {
      desktop: node.styles.desktop ? { ...node.styles.desktop } : undefined,
      tablet: node.styles.tablet ? { ...node.styles.tablet } : undefined,
      mobile: node.styles.mobile ? { ...node.styles.mobile } : undefined,
    },
    motion: node.motion ? { ...node.motion } : undefined,
    visibility: node.visibility ? { ...node.visibility } : undefined,
    children: node.children
      ? node.children.map((child) => cloneNodeWithNewIds(child, idGen))
      : undefined,
  };
}

export function insertNode(
  root: BuilderNode,
  parentId: string,
  newNode: BuilderNode,
  index?: number
): BuilderNode {
  return mapNode(root, parentId, (parent) => {
    if (!isContainerNodeType(parent.type)) return parent;
    const list = parent.children ? [...parent.children] : [];
    const insertAt =
      index === undefined || index < 0 || index > list.length
        ? list.length
        : index;
    list.splice(insertAt, 0, newNode);
    return { ...parent, children: list };
  });
}

export function removeNode(root: BuilderNode, targetId: string): BuilderNode {
  if (root.id === targetId) return root;
  if (!root.children) return root;
  let changed = false;
  const nextChildren: BuilderNode[] = [];
  for (const child of root.children) {
    if (child.id === targetId) {
      if (child.locked) {
        nextChildren.push(child);
      } else {
        changed = true;
      }
      continue;
    }
    const updated = removeNode(child, targetId);
    if (updated !== child) changed = true;
    nextChildren.push(updated);
  }
  return changed ? { ...root, children: nextChildren } : root;
}

export function moveNode(
  root: BuilderNode,
  nodeId: string,
  newParentId: string,
  newIndex?: number
): BuilderNode {
  if (nodeId === root.id) return root;
  // Prevent cycles (cannot drop ancestor into itself or its descendant)
  if (isDescendant(root, nodeId, newParentId)) return root;

  const targetParent = findNodeById(root, newParentId);
  if (!targetParent || !isContainerNodeType(targetParent.type)) return root;

  const movingNode = findNodeById(root, nodeId);
  const currentParentInfo = findParentNode(root, nodeId);
  if (!movingNode || !currentParentInfo) return root;

  let adjustedIndex = newIndex;
  if (
    currentParentInfo.parent.id === newParentId &&
    adjustedIndex !== undefined &&
    currentParentInfo.index < adjustedIndex
  ) {
    adjustedIndex = Math.max(0, adjustedIndex - 1);
  }

  const withoutNode = removeNode(root, nodeId);
  // If node was locked, removeNode kept it
  if (withoutNode === root) return root;
  return insertNode(withoutNode, newParentId, movingNode, adjustedIndex);
}

export function duplicateNode(
  root: BuilderNode,
  nodeId: string,
  idGen: NodeIdGenerator = defaultIdGenerator
): { tree: BuilderNode; newNodeId: string | null } {
  if (nodeId === root.id) return { tree: root, newNodeId: null };
  const parentInfo = findParentNode(root, nodeId);
  if (!parentInfo) return { tree: root, newNodeId: null };

  const source = parentInfo.parent.children?.[parentInfo.index];
  if (!source) return { tree: root, newNodeId: null };

  const clone = cloneNodeWithNewIds(source, idGen);
  clone.name = `${source.name} (Copia)`;
  const nextTree = insertNode(
    root,
    parentInfo.parent.id,
    clone,
    parentInfo.index + 1
  );
  return { tree: nextTree, newNodeId: clone.id };
}

export function moveSibling(
  root: BuilderNode,
  nodeId: string,
  direction: 'up' | 'down'
): BuilderNode {
  const parentInfo = findParentNode(root, nodeId);
  if (!parentInfo || !parentInfo.parent.children) return root;
  const targetIdx =
    direction === 'up' ? parentInfo.index - 1 : parentInfo.index + 1;
  if (targetIdx < 0 || targetIdx >= parentInfo.parent.children.length) {
    return root;
  }
  const nextIdx = direction === 'up' ? targetIdx : targetIdx + 1;
  return moveNode(root, nodeId, parentInfo.parent.id, nextIdx);
}

export function updateNodeProps(
  root: BuilderNode,
  nodeId: string,
  patch: Record<string, unknown>
): BuilderNode {
  return mapNode(root, nodeId, (node) => ({
    ...node,
    props: { ...node.props, ...patch },
  }));
}

export function updateNodeStyle(
  root: BuilderNode,
  nodeId: string,
  viewport: ViewportMode,
  patch: Partial<StyleProperties>
): BuilderNode {
  return mapNode(root, nodeId, (node) => ({
    ...node,
    styles: {
      ...node.styles,
      [viewport]: {
        ...(node.styles[viewport] ?? {}),
        ...patch,
      },
    },
  }));
}

export function resetNodeViewportStyle(
  root: BuilderNode,
  nodeId: string,
  viewport: ViewportMode
): BuilderNode {
  return mapNode(root, nodeId, (node) => ({
    ...node,
    styles: {
      ...node.styles,
      [viewport]: {},
    },
  }));
}

export function updateNodeMotion(
  root: BuilderNode,
  nodeId: string,
  motion: MotionSpec | undefined
): BuilderNode {
  return mapNode(root, nodeId, (node) => ({
    ...node,
    motion,
  }));
}

export function updateNodeVisibility(
  root: BuilderNode,
  nodeId: string,
  visibility: VisibilitySpec
): BuilderNode {
  return mapNode(root, nodeId, (node) => ({
    ...node,
    visibility: { ...(node.visibility ?? {}), ...visibility },
  }));
}

export function toggleNodeHidden(root: BuilderNode, nodeId: string): BuilderNode {
  return mapNode(root, nodeId, (node) => ({ ...node, hidden: !node.hidden }));
}

export function toggleNodeLocked(root: BuilderNode, nodeId: string): BuilderNode {
  return mapNode(root, nodeId, (node) => ({ ...node, locked: !node.locked }));
}

export function renameNode(
  root: BuilderNode,
  nodeId: string,
  name: string
): BuilderNode {
  const clean = name.trim().slice(0, 80);
  if (!clean) return root;
  return mapNode(root, nodeId, (node) => ({ ...node, name: clean }));
}
