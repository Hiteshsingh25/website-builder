'use client';

import {
  createNodeFromType,
  duplicateNodeInDocument,
  findNodeWithPath,
  getComponentDefinition,
  insertNodeInDocument,
  removeNodeInDocument,
  reorderNodeInDocument,
  updateNodeInDocument,
  type EditorDocument,
  type EditorNode,
  type NodeLayout,
  type ResponsiveBreakpoint,
  type StyleMap,
} from '@website-builder/editor-schema';
import { create } from 'zustand';

export type LeftPanelTab = 'add' | 'layers' | 'pages' | 'assets' | 'site';
export type InspectorTab = 'content' | 'style' | 'layout' | 'advanced';
export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error' | 'conflict';

export interface ConflictInfo {
  latestRevision: number;
  latestUpdatedAt?: string;
}

interface EditorState {
  websiteId: string | null;
  pageId: string | null;
  document: EditorDocument | null;
  revision: number;
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  leftTab: LeftPanelTab;
  inspectorTab: InspectorTab;
  viewport: ResponsiveBreakpoint;
  zoom: number;
  leftSidebarOpen: boolean;
  rightSidebarOpen: boolean;
  saveStatus: SaveStatus;
  conflictInfo: ConflictInfo | null;
  dirtyCounter: number;
  historyPast: EditorDocument[];
  historyFuture: EditorDocument[];
  lastHistoryAt: number;
  lastHistoryNodeId: string | null;

  initPage: (websiteId: string, pageId: string, doc: EditorDocument, revision: number) => void;
  selectNode: (nodeId: string | null) => void;
  hoverNode: (nodeId: string | null) => void;
  escapeSelection: () => void;
  setLeftTab: (tab: LeftPanelTab) => void;
  setInspectorTab: (tab: InspectorTab) => void;
  setViewport: (viewport: ResponsiveBreakpoint) => void;
  setZoom: (zoom: number) => void;
  toggleLeftSidebar: () => void;
  toggleRightSidebar: () => void;
  setSaveStatus: (status: SaveStatus, conflict?: ConflictInfo | null) => void;
  markSaved: (newRevision: number) => void;

  updateNodeProps: (nodeId: string, patch: Record<string, unknown>) => void;
  updateNodeStyle: (
    nodeId: string,
    breakpoint: ResponsiveBreakpoint,
    patch: StyleMap,
  ) => void;
  resetNodeStyleKey: (
    nodeId: string,
    breakpoint: ResponsiveBreakpoint,
    key: string,
  ) => void;
  updateNodeLayout: (nodeId: string, patch: Partial<NodeLayout>) => void;
  toggleNodeVisibility: (
    nodeId: string,
    breakpoint: ResponsiveBreakpoint,
  ) => void;
  updatePageSettings: (patch: Partial<EditorDocument['pageSettings']>) => void;

  insertComponent: (type: string, parentId?: string, index?: number) => void;
  duplicateNode: (nodeId: string) => void;
  deleteNode: (nodeId: string) => void;
  reorderNode: (nodeId: string, directionOrIndex: number | 'up' | 'down') => void;

  undo: () => void;
  redo: () => void;
}

const MAX_HISTORY = 50;
const GROUP_WINDOW_MS = 700;

function applyDocumentMutation(
  state: EditorState,
  nextDoc: EditorDocument,
  groupKey: string | null,
): Partial<EditorState> {
  if (!state.document) return {};
  const now = Date.now();
  const shouldCoalesce =
    groupKey !== null &&
    state.lastHistoryNodeId === groupKey &&
    now - state.lastHistoryAt < GROUP_WINDOW_MS &&
    state.historyPast.length > 0;

  const nextPast = shouldCoalesce
    ? state.historyPast
    : [...state.historyPast, state.document].slice(-MAX_HISTORY);

  return {
    document: nextDoc,
    historyPast: nextPast,
    historyFuture: [],
    lastHistoryAt: now,
    lastHistoryNodeId: groupKey,
    dirtyCounter: state.dirtyCounter + 1,
    saveStatus: state.saveStatus === 'conflict' ? 'conflict' : 'idle',
  };
}

export const useEditorStore = create<EditorState>((set, get) => ({
  websiteId: null,
  pageId: null,
  document: null,
  revision: 1,
  selectedNodeId: null,
  hoveredNodeId: null,
  leftTab: 'add',
  inspectorTab: 'content',
  viewport: 'desktop',
  zoom: 1,
  leftSidebarOpen: true,
  rightSidebarOpen: true,
  saveStatus: 'saved',
  conflictInfo: null,
  dirtyCounter: 0,
  historyPast: [],
  historyFuture: [],
  lastHistoryAt: 0,
  lastHistoryNodeId: null,

  initPage: (websiteId, pageId, doc, revision) =>
    set({
      websiteId,
      pageId,
      document: doc,
      revision,
      selectedNodeId: doc.root.children[1]?.id ?? doc.root.children[0]?.id ?? doc.root.id,
      hoveredNodeId: null,
      saveStatus: 'saved',
      conflictInfo: null,
      dirtyCounter: 0,
      historyPast: [],
      historyFuture: [],
      lastHistoryAt: 0,
      lastHistoryNodeId: null,
    }),

  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),
  hoverNode: (nodeId) => set({ hoveredNodeId: nodeId }),

  escapeSelection: () => {
    const { document, selectedNodeId } = get();
    if (!document || !selectedNodeId) return;
    if (selectedNodeId === document.root.id) {
      set({ selectedNodeId: null });
      return;
    }
    const { path } = findNodeWithPath(document, selectedNodeId);
    if (path.length >= 2) {
      const parent = path[path.length - 2];
      set({ selectedNodeId: parent?.id ?? null });
    } else {
      set({ selectedNodeId: null });
    }
  },

  setLeftTab: (leftTab) => set({ leftTab }),
  setInspectorTab: (inspectorTab) => set({ inspectorTab }),
  setViewport: (viewport) => set({ viewport }),
  setZoom: (zoom) => set({ zoom }),
  toggleLeftSidebar: () =>
    set((s) => ({ leftSidebarOpen: !s.leftSidebarOpen })),
  toggleRightSidebar: () =>
    set((s) => ({ rightSidebarOpen: !s.rightSidebarOpen })),

  setSaveStatus: (saveStatus, conflict = null) =>
    set({ saveStatus, conflictInfo: conflict }),

  markSaved: (newRevision) =>
    set({
      revision: newRevision,
      saveStatus: 'saved',
      conflictInfo: null,
    }),

  updateNodeProps: (nodeId, patch) =>
    set((state) => {
      if (!state.document) return state;
      const nextDoc = updateNodeInDocument(state.document, nodeId, (node) => ({
        ...node,
        props: { ...node.props, ...patch },
      }));
      return applyDocumentMutation(state, nextDoc, `props:${nodeId}`);
    }),

  updateNodeStyle: (nodeId, breakpoint, patch) =>
    set((state) => {
      if (!state.document) return state;
      const bucket = breakpoint === 'desktop' ? 'base' : breakpoint;
      const nextDoc = updateNodeInDocument(state.document, nodeId, (node) => {
        const existingStyles = node.styles ?? {};
        const currentBucket = existingStyles[bucket] ?? {};
        return {
          ...node,
          styles: {
            ...existingStyles,
            [bucket]: { ...currentBucket, ...patch },
          },
        };
      });
      return applyDocumentMutation(state, nextDoc, `style:${nodeId}:${bucket}`);
    }),

  resetNodeStyleKey: (nodeId, breakpoint, key) =>
    set((state) => {
      if (!state.document) return state;
      const bucket = breakpoint === 'desktop' ? 'base' : breakpoint;
      const nextDoc = updateNodeInDocument(state.document, nodeId, (node) => {
        const existingStyles = node.styles ?? {};
        const currentBucket = { ...(existingStyles[bucket] ?? {}) };
        delete currentBucket[key];
        return {
          ...node,
          styles: {
            ...existingStyles,
            [bucket]: currentBucket,
          },
        };
      });
      return applyDocumentMutation(state, nextDoc, null);
    }),

  updateNodeLayout: (nodeId, patch) =>
    set((state) => {
      if (!state.document) return state;
      const nextDoc = updateNodeInDocument(state.document, nodeId, (node) => ({
        ...node,
        layout: {
          mode: node.layout?.mode ?? 'flow',
          ...node.layout,
          ...patch,
        },
      }));
      return applyDocumentMutation(state, nextDoc, `layout:${nodeId}`);
    }),

  toggleNodeVisibility: (nodeId, breakpoint) =>
    set((state) => {
      if (!state.document) return state;
      const nextDoc = updateNodeInDocument(state.document, nodeId, (node) => {
        const hidden = node.hidden ?? {};
        return {
          ...node,
          hidden: {
            ...hidden,
            [breakpoint]: !hidden[breakpoint],
          },
        };
      });
      return applyDocumentMutation(state, nextDoc, null);
    }),

  updatePageSettings: (patch) =>
    set((state) => {
      if (!state.document) return state;
      const nextDoc: EditorDocument = {
        ...state.document,
        pageSettings: {
          ...state.document.pageSettings,
          ...patch,
        },
      };
      return applyDocumentMutation(state, nextDoc, 'pageSettings');
    }),

  insertComponent: (type, parentId, index) =>
    set((state) => {
      if (!state.document) return state;
      const newNode: EditorNode = createNodeFromType(type);
      let targetParentId = parentId;
      if (!targetParentId && state.selectedNodeId) {
        const found = findNodeWithPath(state.document, state.selectedNodeId);
        const def = found.node ? getComponentDefinition(found.node.type) : null;
        if (def?.acceptsChildren) {
          targetParentId = found.node!.id;
        }
      }
      const nextDoc = insertNodeInDocument(
        state.document,
        newNode,
        targetParentId,
        index,
      );
      return {
        ...applyDocumentMutation(state, nextDoc, null),
        selectedNodeId: newNode.id,
      };
    }),

  duplicateNode: (nodeId) =>
    set((state) => {
      if (!state.document) return state;
      const { document: nextDoc, duplicatedId } = duplicateNodeInDocument(
        state.document,
        nodeId,
      );
      return {
        ...applyDocumentMutation(state, nextDoc, null),
        selectedNodeId: duplicatedId ?? state.selectedNodeId,
      };
    }),

  deleteNode: (nodeId) =>
    set((state) => {
      if (!state.document || nodeId === state.document.root.id) return state;
      const nextDoc = removeNodeInDocument(state.document, nodeId);
      return {
        ...applyDocumentMutation(state, nextDoc, null),
        selectedNodeId:
          state.selectedNodeId === nodeId ? null : state.selectedNodeId,
      };
    }),

  reorderNode: (nodeId, directionOrIndex) =>
    set((state) => {
      if (!state.document) return state;
      const nextDoc = reorderNodeInDocument(
        state.document,
        nodeId,
        directionOrIndex,
      );
      return applyDocumentMutation(state, nextDoc, null);
    }),

  undo: () =>
    set((state) => {
      if (!state.document || state.historyPast.length === 0) return state;
      const previous = state.historyPast[state.historyPast.length - 1]!;
      const nextPast = state.historyPast.slice(0, -1);
      return {
        document: previous,
        historyPast: nextPast,
        historyFuture: [state.document, ...state.historyFuture].slice(
          0,
          MAX_HISTORY,
        ),
        dirtyCounter: state.dirtyCounter + 1,
        lastHistoryNodeId: null,
      };
    }),

  redo: () =>
    set((state) => {
      if (!state.document || state.historyFuture.length === 0) return state;
      const next = state.historyFuture[0]!;
      const nextFuture = state.historyFuture.slice(1);
      return {
        document: next,
        historyPast: [...state.historyPast, state.document].slice(
          -MAX_HISTORY,
        ),
        historyFuture: nextFuture,
        dirtyCounter: state.dirtyCounter + 1,
        lastHistoryNodeId: null,
      };
    }),
}));
