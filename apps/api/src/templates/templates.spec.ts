import {
  cloneDocumentWithFreshIds,
  resolveNodeStyles,
  validateEditorDocument,
  type EditorNode,
} from '@website-builder/editor-schema';
import {
  SEED_TEMPLATES,
  TEMPLATE_CATEGORIES,
} from '@website-builder/template-data';

describe('Template data & Editor schema', () => {
  it('provides at least 2 published templates for every initial category', () => {
    for (const category of TEMPLATE_CATEGORIES) {
      const matches = SEED_TEMPLATES.filter((t) => t.category === category);
      expect(matches.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('validates every seed template page document against editorDocumentSchema', () => {
    for (const tpl of SEED_TEMPLATES) {
      for (const page of tpl.pages) {
        const result = validateEditorDocument(page.document);
        expect(result.success).toBe(true);
      }
    }
  });

  it('clones template documents with completely fresh node IDs', () => {
    const sampleDoc = SEED_TEMPLATES[0]!.pages[0]!.document;
    const cloned = cloneDocumentWithFreshIds(sampleDoc);

    expect(cloned.root.id).not.toBe(sampleDoc.root.id);
    expect(cloned.root.children.length).toBe(sampleDoc.root.children.length);
    for (let i = 0; i < sampleDoc.root.children.length; i += 1) {
      expect(cloned.root.children[i]!.id).not.toBe(
        sampleDoc.root.children[i]!.id,
      );
    }
  });

  it('inherits desktop styles into tablet and mobile without mutating base values', () => {
    const node: EditorNode = {
      id: 'hero_1',
      type: 'Hero',
      props: {},
      styles: {
        base: { paddingTop: 96, color: '#ffffff' },
        tablet: { paddingTop: 72 },
        mobile: { paddingTop: 48 },
      },
    };

    expect(resolveNodeStyles(node, 'desktop')).toEqual({
      paddingTop: 96,
      color: '#ffffff',
    });
    expect(resolveNodeStyles(node, 'tablet')).toEqual({
      paddingTop: 72,
      color: '#ffffff',
    });
    expect(resolveNodeStyles(node, 'mobile')).toEqual({
      paddingTop: 48,
      color: '#ffffff',
    });
  });

  it('rejects documents containing embedded base64 media', () => {
    const invalidDoc = cloneDocumentWithFreshIds(
      SEED_TEMPLATES[0]!.pages[0]!.document,
    );
    invalidDoc.root.children[1]!.props.backgroundImageUrl =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==';

    const result = validateEditorDocument(invalidDoc);
    expect(result.success).toBe(false);
  });
});
