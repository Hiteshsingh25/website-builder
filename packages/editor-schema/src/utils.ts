import { getComponentDefinition } from './registry';
import {
  SCHEMA_VERSION,
  type EditorDocument,
  type EditorNode,
  type ResponsiveBreakpoint,
  type StyleMap,
} from './types';

let counter = 0;

/**
 * Generates a unique node ID suitable for editor trees and template cloning.
 */
export function createNodeId(prefix = 'node'): string {
  counter = (counter + 1) % 1_000_000;
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${counter.toString(36)}_${randomPart}`;
}

/**
 * Deep-clones an EditorNode and assigns fresh IDs to it and all descendants.
 */
export function cloneNodeWithFreshIds(node: EditorNode): EditorNode {
  return {
    ...node,
    id: createNodeId(node.type.toLowerCase()),
    props: structuredClone(node.props),
    styles: node.styles ? structuredClone(node.styles) : undefined,
    layout: node.layout ? structuredClone(node.layout) : undefined,
    hidden: node.hidden ? structuredClone(node.hidden) : undefined,
    children: node.children
      ? node.children.map((child) => cloneNodeWithFreshIds(child))
      : undefined,
  };
}

/**
 * Deep-clones an EditorDocument with fresh node IDs so templates remain immutable.
 */
export function cloneDocumentWithFreshIds(doc: EditorDocument): EditorDocument {
  return {
    schemaVersion: doc.schemaVersion,
    pageSettings: structuredClone(doc.pageSettings),
    root: {
      id: createNodeId('root'),
      type: 'PageRoot',
      props: structuredClone(doc.root.props),
      children: doc.root.children.map((child) => cloneNodeWithFreshIds(child)),
    },
  };
}

/**
 * Creates a clean starter document for newly added blank pages.
 */
export function createEmptyDocument(title = 'New Page'): EditorDocument {
  return {
    schemaVersion: SCHEMA_VERSION,
    pageSettings: {
      backgroundColor: '#ffffff',
      contentWidth: 1200,
    },
    root: {
      id: createNodeId('root'),
      type: 'PageRoot',
      props: { title },
      children: [
        createNodeFromType('Hero', {
          eyebrow: title,
          headline: `Welcome to ${title}`,
          subheadline:
            'Customize this section or add components from the left panel.',
        }),
      ],
    },
  };
}

/**
 * Instantiates a new EditorNode from the component registry defaults.
 */
export function createNodeFromType(
  type: string,
  propOverrides?: Record<string, unknown>,
): EditorNode {
  const def = getComponentDefinition(type);
  if (!def) {
    throw new Error(`Unsupported component type: ${type}`);
  }
  return {
    id: createNodeId(type.toLowerCase()),
    type: def.type,
    props: {
      ...structuredClone(def.defaultProps),
      ...(propOverrides ?? {}),
    },
    styles: def.defaultStyles
      ? { base: structuredClone(def.defaultStyles) }
      : undefined,
    layout: def.defaultLayout ? structuredClone(def.defaultLayout) : undefined,
    children: def.acceptsChildren ? [] : undefined,
  };
}

/**
 * Resolves effective styles for a node at a given breakpoint using inheritance:
 * desktop uses `base`; tablet inherits `base` + `tablet`; mobile inherits `base` + `tablet` + `mobile`.
 */
export function resolveNodeStyles(
  node: EditorNode,
  breakpoint: ResponsiveBreakpoint,
): StyleMap {
  const base = node.styles?.base ?? {};
  if (breakpoint === 'desktop') {
    return { ...base };
  }
  const tablet = node.styles?.tablet ?? {};
  if (breakpoint === 'tablet') {
    return { ...base, ...tablet };
  }
  const mobile = node.styles?.mobile ?? {};
  return { ...base, ...tablet, ...mobile };
}

/**
 * Checks whether a node is hidden at the given breakpoint.
 */
export function isNodeHiddenAtBreakpoint(
  node: EditorNode,
  breakpoint: ResponsiveBreakpoint,
): boolean {
  return Boolean(node.hidden?.[breakpoint]);
}

/**
 * Finds a node by ID anywhere in the document tree, along with its ancestor path.
 */
export function findNodeWithPath(
  doc: EditorDocument,
  targetId: string,
): { node: EditorNode | null; path: Array<{ id: string; type: string; label: string }> } {
  const rootLabel =
    typeof doc.root.props.title === 'string' ? doc.root.props.title : 'Page';

  if (targetId === doc.root.id) {
    return {
      node: null,
      path: [{ id: doc.root.id, type: 'PageRoot', label: rootLabel }],
    };
  }

  function walk(
    nodes: EditorNode[],
    trail: Array<{ id: string; type: string; label: string }>,
  ): { node: EditorNode | null; path: Array<{ id: string; type: string; label: string }> } | null {
    for (const node of nodes) {
      const def = getComponentDefinition(node.type);
      const label = def?.displayName ?? node.type;
      const nextTrail = [...trail, { id: node.id, type: node.type, label }];
      if (node.id === targetId) {
        return { node, path: nextTrail };
      }
      if (node.children?.length) {
        const found = walk(node.children, nextTrail);
        if (found) {
          return found;
        }
      }
    }
    return null;
  }

  const found = walk(doc.root.children, [
    { id: doc.root.id, type: 'PageRoot', label: rootLabel },
  ]);
  return (
    found ?? {
      node: null,
      path: [{ id: doc.root.id, type: 'PageRoot', label: rootLabel }],
    }
  );
}

/**
 * Immutably updates a node by ID in the document tree.
 */
export function updateNodeInDocument(
  doc: EditorDocument,
  nodeId: string,
  updater: (node: EditorNode) => EditorNode,
): EditorDocument {
  const updateList = (nodes: EditorNode[]): EditorNode[] =>
    nodes.map((node) => {
      if (node.id === nodeId) {
        return updater(node);
      }
      if (node.children?.length) {
        return {
          ...node,
          children: updateList(node.children),
        };
      }
      return node;
    });

  return {
    ...doc,
    root: {
      ...doc.root,
      children: updateList(doc.root.children),
    },
  };
}

/**
 * Immutably inserts a node into a target parent (defaults to PageRoot) at optional index.
 */
export function insertNodeInDocument(
  doc: EditorDocument,
  newNode: EditorNode,
  parentId?: string,
  index?: number,
): EditorDocument {
  if (!parentId || parentId === doc.root.id) {
    const next = [...doc.root.children];
    const targetIdx =
      index !== undefined ? Math.max(0, Math.min(index, next.length)) : next.length;
    next.splice(targetIdx, 0, newNode);
    return {
      ...doc,
      root: {
        ...doc.root,
        children: next,
      },
    };
  }

  return updateNodeInDocument(doc, parentId, (parent) => {
    const existing = parent.children ? [...parent.children] : [];
    const targetIdx =
      index !== undefined
        ? Math.max(0, Math.min(index, existing.length))
        : existing.length;
    existing.splice(targetIdx, 0, newNode);
    return {
      ...parent,
      children: existing,
    };
  });
}

/**
 * Immutably duplicates a node immediately after itself.
 */
export function duplicateNodeInDocument(
  doc: EditorDocument,
  nodeId: string,
): { document: EditorDocument; duplicatedId: string | null } {
  let duplicatedId: string | null = null;

  const dupList = (nodes: EditorNode[]): EditorNode[] => {
    const result: EditorNode[] = [];
    for (const node of nodes) {
      if (node.id === nodeId) {
        const clone = cloneNodeWithFreshIds(node);
        duplicatedId = clone.id;
        result.push(node, clone);
      } else if (node.children?.length) {
        result.push({
          ...node,
          children: dupList(node.children),
        });
      } else {
        result.push(node);
      }
    }
    return result;
  };

  return {
    document: {
      ...doc,
      root: {
        ...doc.root,
        children: dupList(doc.root.children),
      },
    },
    duplicatedId,
  };
}

/**
 * Immutably deletes a node by ID.
 */
export function removeNodeInDocument(
  doc: EditorDocument,
  nodeId: string,
): EditorDocument {
  const filterList = (nodes: EditorNode[]): EditorNode[] =>
    nodes
      .filter((node) => node.id !== nodeId)
      .map((node) =>
        node.children?.length
          ? { ...node, children: filterList(node.children) }
          : node,
      );

  return {
    ...doc,
    root: {
      ...doc.root,
      children: filterList(doc.root.children),
    },
  };
}

/**
 * Reorders a node relative to its siblings (by direction or target index).
 */
export function reorderNodeInDocument(
  doc: EditorDocument,
  nodeId: string,
  targetIndexOrDirection: number | 'up' | 'down',
): EditorDocument {
  const reorderList = (nodes: EditorNode[]): EditorNode[] => {
    const currentIndex = nodes.findIndex((n) => n.id === nodeId);
    if (currentIndex !== -1) {
      const next = [...nodes];
      const targetIndex =
        targetIndexOrDirection === 'up'
          ? Math.max(0, currentIndex - 1)
          : targetIndexOrDirection === 'down'
            ? Math.min(next.length - 1, currentIndex + 1)
            : Math.max(0, Math.min(next.length - 1, targetIndexOrDirection));
      if (targetIndex === currentIndex) {
        return nodes;
      }
      const [moved] = next.splice(currentIndex, 1);
      if (moved) {
        next.splice(targetIndex, 0, moved);
      }
      return next;
    }

    return nodes.map((node) =>
      node.children?.length
        ? { ...node, children: reorderList(node.children) }
        : node,
    );
  };

  return {
    ...doc,
    root: {
      ...doc.root,
      children: reorderList(doc.root.children),
    },
  };
}
