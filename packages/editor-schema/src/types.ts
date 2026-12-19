export const SCHEMA_VERSION = 1;

export type ResponsiveBreakpoint = 'desktop' | 'tablet' | 'mobile';

export const BREAKPOINTS: Record<
  ResponsiveBreakpoint,
  { label: string; minWidth: number; maxWidth?: number; previewWidth: number }
> = {
  desktop: {
    label: 'Desktop',
    minWidth: 1024,
    previewWidth: 1280,
  },
  tablet: {
    label: 'Tablet',
    minWidth: 768,
    maxWidth: 1023,
    previewWidth: 820,
  },
  mobile: {
    label: 'Mobile',
    minWidth: 0,
    maxWidth: 767,
    previewWidth: 390,
  },
};

export type StyleValue = string | number;
export type StyleMap = Record<string, StyleValue>;

export interface ResponsiveStyles {
  base?: StyleMap;
  tablet?: StyleMap;
  mobile?: StyleMap;
}

export type LayoutMode = 'flow' | 'flex' | 'grid' | 'absolute';

export interface NodeLayout {
  mode: LayoutMode;
  width?: string | number;
  height?: string | number;
  x?: number;
  y?: number;
  alignSelf?: string;
  justifyContent?: string;
  alignItems?: string;
  flexDirection?: 'row' | 'column';
  flexWrap?: 'nowrap' | 'wrap';
  gridColumns?: number;
  gap?: number;
  containerWidth?: 'contained' | 'full';
}

export interface BreakpointVisibility {
  desktop?: boolean;
  tablet?: boolean;
  mobile?: boolean;
}

export interface EditorNode {
  id: string;
  type: string;
  props: Record<string, unknown>;
  styles?: ResponsiveStyles;
  layout?: NodeLayout;
  children?: EditorNode[];
  hidden?: BreakpointVisibility;
}

export interface PageRootNode {
  id: string;
  type: 'PageRoot';
  props: Record<string, unknown>;
  children: EditorNode[];
}

export interface PageSettings {
  backgroundColor?: string;
  contentWidth?: number;
  customCssTokens?: Record<string, string>;
}

export interface EditorDocument {
  schemaVersion: number;
  root: PageRootNode;
  pageSettings: PageSettings;
}

export interface WebsiteThemeConfig {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    [key: string]: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  buttons?: Record<string, unknown>;
  contentWidth?: number;
}
