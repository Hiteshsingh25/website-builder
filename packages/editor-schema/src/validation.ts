import { z } from 'zod';
import { ALLOWED_STYLE_KEYS, COMPONENT_DEFINITIONS } from './registry';
import { SCHEMA_VERSION, type EditorDocument, type EditorNode } from './types';

const styleValueSchema = z.union([z.string(), z.number()]);

const styleMapSchema = z
  .record(z.string(), styleValueSchema)
  .refine(
    (styles) => Object.keys(styles).every((key) => ALLOWED_STYLE_KEYS.has(key)),
    { message: 'Styles contain an unsupported CSS property' },
  );

const responsiveStylesSchema = z.object({
  base: styleMapSchema.optional(),
  tablet: styleMapSchema.optional(),
  mobile: styleMapSchema.optional(),
});

const nodeLayoutSchema = z.object({
  mode: z.enum(['flow', 'flex', 'grid', 'absolute']),
  width: z.union([z.string(), z.number()]).optional(),
  height: z.union([z.string(), z.number()]).optional(),
  x: z.number().optional(),
  y: z.number().optional(),
  alignSelf: z.string().optional(),
  justifyContent: z.string().optional(),
  alignItems: z.string().optional(),
  flexDirection: z.enum(['row', 'column']).optional(),
  flexWrap: z.enum(['nowrap', 'wrap']).optional(),
  gridColumns: z.number().int().min(1).max(12).optional(),
  gap: z.number().min(0).max(200).optional(),
  containerWidth: z.enum(['contained', 'full']).optional(),
});

const breakpointVisibilitySchema = z.object({
  desktop: z.boolean().optional(),
  tablet: z.boolean().optional(),
  mobile: z.boolean().optional(),
});

function containsEmbeddedBase64(value: unknown): boolean {
  if (typeof value === 'string') {
    return /^data:(image|video)\/[a-zA-Z0-9.+-]+;base64,/i.test(value.trim());
  }
  if (Array.isArray(value)) {
    return value.some(containsEmbeddedBase64);
  }
  if (typeof value === 'object' && value !== null) {
    return Object.values(value).some(containsEmbeddedBase64);
  }
  return false;
}

export const editorNodeSchema: z.ZodType<EditorNode> = z.lazy(() =>
  z.object({
    id: z.string().min(1),
    type: z
      .string()
      .min(1)
      .refine((type) => Boolean(COMPONENT_DEFINITIONS[type]), {
        message: 'Unknown component type in document',
      }),
    props: z
      .record(z.string(), z.unknown())
      .refine((props) => !containsEmbeddedBase64(props), {
        message: 'Embedded base64 media is not allowed; use uploaded asset URLs',
      }),
    styles: responsiveStylesSchema.optional(),
    layout: nodeLayoutSchema.optional(),
    children: z.array(editorNodeSchema).optional(),
    hidden: breakpointVisibilitySchema.optional(),
  }),
);

export const editorDocumentSchema = z.object({
  schemaVersion: z.number().int().min(1).max(SCHEMA_VERSION),
  root: z.object({
    id: z.string().min(1),
    type: z.literal('PageRoot'),
    props: z.record(z.string(), z.unknown()),
    children: z.array(editorNodeSchema),
  }),
  pageSettings: z.object({
    backgroundColor: z.string().optional(),
    contentWidth: z.number().int().min(600).max(1920).optional(),
    customCssTokens: z.record(z.string(), z.string()).optional(),
  }),
});

export function validateEditorDocument(input: unknown): {
  success: boolean;
  data?: EditorDocument;
  errors?: string[];
} {
  const result = editorDocumentSchema.safeParse(input);
  if (!result.success) {
    return {
      success: false,
      errors: result.error.issues.map(
        (issue) => `${issue.path.join('.') || 'document'}: ${issue.message}`,
      ),
    };
  }
  return {
    success: true,
    data: result.data,
  };
}
