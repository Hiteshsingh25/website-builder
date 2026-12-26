'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Image as ImageIcon,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  findNodeWithPath,
  getComponentDefinition,
  resolveNodeStyles,
  type EditorNode,
  type InspectorFieldDef,
  type LayoutMode,
  type ResponsiveBreakpoint,
} from '@website-builder/editor-schema';
import { AssetPickerModal } from '@/features/assets/AssetPickerModal';
import { useEditorStore, type InspectorTab } from '../store/editor-store';

interface InspectorPanelProps {
  websiteId: string;
}

export function InspectorPanel({ websiteId }: InspectorPanelProps) {
  const {
    document,
    selectedNodeId,
    inspectorTab,
    viewport,
    setInspectorTab,
    updateNodeProps,
    updateNodeStyle,
    resetNodeStyleKey,
    updateNodeLayout,
    toggleNodeVisibility,
    updatePageSettings,
    duplicateNode,
    deleteNode,
  } = useEditorStore();

  const [mediaFieldTarget, setMediaFieldTarget] = useState<{
    nodeId: string;
    fieldKey: string;
    mediaKind?: 'image' | 'video' | 'any';
    currentUrl?: string;
  } | null>(null);

  if (!document) return null;

  const isRootSelected = !selectedNodeId || selectedNodeId === document.root.id;
  const found = selectedNodeId
    ? findNodeWithPath(document, selectedNodeId)
    : { node: null, path: [] };
  const node: EditorNode | null = found.node;

  if (isRootSelected || !node) {
    return (
      <aside
        className="flex w-80 shrink-0 flex-col border-l bg-white"
        style={{ borderColor: 'var(--line-light)', color: 'var(--ink)' }}
      >
        <div
          className="border-b px-4 py-3"
          style={{ borderColor: 'var(--line-light)' }}
        >
          <p
            className="text-xs font-semibold uppercase tracking-[0.06em]"
            style={{ color: 'var(--muted-light)' }}
          >
            Page Settings
          </p>
          <p className="mt-0.5 text-sm font-semibold">Page Root</p>
        </div>

        <div className="space-y-4 p-4">
          <div>
            <label
              className="block text-xs font-semibold"
              style={{ color: 'var(--ink)' }}
            >
              Page Background Color
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="color"
                value={document.pageSettings.backgroundColor ?? '#ffffff'}
                onChange={(e) =>
                  updatePageSettings({ backgroundColor: e.target.value })
                }
                className="h-8 w-10 cursor-pointer rounded-[4px] border"
                style={{ borderColor: 'var(--line-light)' }}
              />
              <input
                type="text"
                value={document.pageSettings.backgroundColor ?? '#ffffff'}
                onChange={(e) =>
                  updatePageSettings({ backgroundColor: e.target.value })
                }
                className="focus-light flex-1 rounded-[4px] border bg-white px-2.5 py-1.5 font-mono text-xs outline-none focus:border-[var(--forest)]"
                style={{ borderColor: 'var(--line-light)' }}
              />
            </div>
          </div>

          <div>
            <label
              className="block text-xs font-semibold"
              style={{ color: 'var(--ink)' }}
            >
              Max Content Width (px)
            </label>
            <input
              type="number"
              min={640}
              max={1600}
              step={20}
              value={document.pageSettings.contentWidth ?? 1200}
              onChange={(e) =>
                updatePageSettings({
                  contentWidth: Number(e.target.value) || 1200,
                })
              }
              className="focus-light mt-1.5 w-full rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
              style={{ borderColor: 'var(--line-light)' }}
            />
          </div>

          <p
            className="rounded-[6px] border p-3 text-xs leading-relaxed"
            style={{
              backgroundColor: 'var(--paper)',
              borderColor: 'var(--line-light)',
              color: 'var(--muted-light)',
            }}
          >
            Click any section, heading, image, or button on the canvas to edit
            its content, typography, colors, and responsive layout.
          </p>
        </div>
      </aside>
    );
  }

  const def = getComponentDefinition(node.type);
  const resolvedStyles = resolveNodeStyles(node, viewport);
  const bucketKey = viewport === 'desktop' ? 'base' : viewport;
  const currentBucket = node.styles?.[bucketKey] ?? {};

  const isOverridden = (styleKey: string): boolean => {
    if (viewport === 'desktop') return false;
    return currentBucket[styleKey] !== undefined;
  };

  const renderStyleInput = (
    label: string,
    styleKey: string,
    inputType: 'color' | 'number' | 'text' | 'select',
    options?: Array<{ label: string; value: string }>,
    placeholder?: string,
  ) => {
    const val = resolvedStyles[styleKey];
    const overridden = isOverridden(styleKey);

    return (
      <div key={styleKey} className="space-y-1">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-semibold">{label}</label>
          <div className="flex items-center gap-1">
            {viewport !== 'desktop' ? (
              <span
                className="rounded-[4px] border px-1.5 py-0.5 text-[9px] font-semibold uppercase"
                style={
                  overridden
                    ? {
                        backgroundColor: 'var(--lime)',
                        borderColor: 'var(--forest)',
                        color: 'var(--ink)',
                      }
                    : {
                        backgroundColor: 'var(--paper)',
                        borderColor: 'var(--line-light)',
                        color: 'var(--muted-light)',
                      }
                }
              >
                {overridden ? 'Overridden' : 'Inherited'}
              </span>
            ) : null}
            {overridden ? (
              <button
                type="button"
                title="Reset to inherited value"
                onClick={() => resetNodeStyleKey(node.id, viewport, styleKey)}
                className="focus-light rounded-[4px] p-0.5 text-[var(--muted-light)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            ) : null}
          </div>
        </div>

        {inputType === 'color' ? (
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={typeof val === 'string' && val.startsWith('#') ? val : '#10261c'}
              onChange={(e) =>
                updateNodeStyle(node.id, viewport, { [styleKey]: e.target.value })
              }
              className="h-7 w-9 cursor-pointer rounded-[4px] border"
              style={{ borderColor: 'var(--line-light)' }}
            />
            <input
              type="text"
              value={val !== undefined ? String(val) : ''}
              placeholder={placeholder ?? '#10261c'}
              onChange={(e) =>
                updateNodeStyle(node.id, viewport, { [styleKey]: e.target.value })
              }
              className="focus-light flex-1 rounded-[4px] border bg-white px-2.5 py-1 font-mono text-xs outline-none focus:border-[var(--forest)]"
              style={{ borderColor: 'var(--line-light)' }}
            />
          </div>
        ) : inputType === 'select' && options ? (
          <select
            value={val !== undefined ? String(val) : ''}
            onChange={(e) =>
              updateNodeStyle(node.id, viewport, { [styleKey]: e.target.value })
            }
            className="focus-light w-full rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
            style={{ borderColor: 'var(--line-light)' }}
          >
            <option value="">Default</option>
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ) : inputType === 'number' ? (
          <input
            type="number"
            value={val !== undefined ? Number(val) : ''}
            placeholder={placeholder}
            onChange={(e) => {
              const raw = e.target.value;
              updateNodeStyle(node.id, viewport, {
                [styleKey]: raw === '' ? '' : Number(raw),
              });
            }}
            className="focus-light w-full rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
            style={{ borderColor: 'var(--line-light)' }}
          />
        ) : (
          <input
            type="text"
            value={val !== undefined ? String(val) : ''}
            placeholder={placeholder}
            onChange={(e) =>
              updateNodeStyle(node.id, viewport, { [styleKey]: e.target.value })
            }
            className="focus-light w-full rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
            style={{ borderColor: 'var(--line-light)' }}
          />
        )}
      </div>
    );
  };

  const renderContentField = (field: InspectorFieldDef) => {
    if (field.showWhen) {
      const depVal = node.props[field.showWhen.field];
      if (depVal !== field.showWhen.equals) {
        return null;
      }
    }

    const currentVal = node.props[field.key];

    if (field.type === 'textarea') {
      return (
        <div key={field.key} className="space-y-1">
          <label className="block text-xs font-semibold">{field.label}</label>
          <textarea
            rows={3}
            value={typeof currentVal === 'string' ? currentVal : ''}
            onChange={(e) =>
              updateNodeProps(node.id, { [field.key]: e.target.value })
            }
            className="focus-light w-full rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
            style={{ borderColor: 'var(--line-light)' }}
          />
        </div>
      );
    }

    if (field.type === 'select' && field.options) {
      return (
        <div key={field.key} className="space-y-1">
          <label className="block text-xs font-semibold">{field.label}</label>
          <select
            value={currentVal !== undefined ? String(currentVal) : ''}
            onChange={(e) =>
              updateNodeProps(node.id, { [field.key]: e.target.value })
            }
            className="focus-light w-full rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
            style={{ borderColor: 'var(--line-light)' }}
          >
            {field.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      );
    }

    if (field.type === 'boolean') {
      return (
        <label
          key={field.key}
          className="flex items-center justify-between rounded-[4px] border px-3 py-2 text-xs font-semibold"
          style={{ borderColor: 'var(--line-light)' }}
        >
          <span>{field.label}</span>
          <input
            type="checkbox"
            checked={Boolean(currentVal)}
            onChange={(e) =>
              updateNodeProps(node.id, { [field.key]: e.target.checked })
            }
            className="h-4 w-4 accent-[var(--forest)]"
          />
        </label>
      );
    }

    if (field.type === 'color') {
      return (
        <div key={field.key} className="space-y-1">
          <label className="block text-xs font-semibold">{field.label}</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={typeof currentVal === 'string' ? currentVal : '#10261c'}
              onChange={(e) =>
                updateNodeProps(node.id, { [field.key]: e.target.value })
              }
              className="h-7 w-9 cursor-pointer rounded-[4px] border"
              style={{ borderColor: 'var(--line-light)' }}
            />
            <input
              type="text"
              value={typeof currentVal === 'string' ? currentVal : ''}
              onChange={(e) =>
                updateNodeProps(node.id, { [field.key]: e.target.value })
              }
              className="focus-light flex-1 rounded-[4px] border bg-white px-2.5 py-1 font-mono text-xs outline-none focus:border-[var(--forest)]"
              style={{ borderColor: 'var(--line-light)' }}
            />
          </div>
        </div>
      );
    }

    if (field.type === 'number') {
      return (
        <div key={field.key} className="space-y-1">
          <label className="block text-xs font-semibold">{field.label}</label>
          <input
            type="number"
            step={field.key === 'overlayOpacity' ? '0.05' : '1'}
            min={field.key === 'overlayOpacity' ? 0 : undefined}
            max={field.key === 'overlayOpacity' ? 1 : undefined}
            value={currentVal !== undefined ? Number(currentVal) : ''}
            onChange={(e) =>
              updateNodeProps(node.id, { [field.key]: Number(e.target.value) })
            }
            className="focus-light w-full rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
            style={{ borderColor: 'var(--line-light)' }}
          />
        </div>
      );
    }

    if (field.type === 'media') {
      const urlValue = typeof currentVal === 'string' ? currentVal : '';
      return (
        <div key={field.key} className="space-y-1.5">
          <label className="block text-xs font-semibold">{field.label}</label>
          <input
            type="url"
            value={urlValue}
            placeholder="https://... or choose uploaded asset"
            onChange={(e) =>
              updateNodeProps(node.id, { [field.key]: e.target.value })
            }
            className="focus-light w-full rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
            style={{ borderColor: 'var(--line-light)' }}
          />
          <button
            type="button"
            onClick={() =>
              setMediaFieldTarget({
                nodeId: node.id,
                fieldKey: field.key,
                mediaKind: field.mediaKind,
                currentUrl: urlValue,
              })
            }
            className="focus-light inline-flex w-full items-center justify-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--forest)]"
            style={{
              borderColor: 'var(--line-light)',
              backgroundColor: 'var(--paper)',
              color: 'var(--ink)',
            }}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Choose or Upload {field.mediaKind === 'video' ? 'Video' : 'Image'}
          </button>
        </div>
      );
    }

    return (
      <div key={field.key} className="space-y-1">
        <label className="block text-xs font-semibold">{field.label}</label>
        <input
          type="text"
          value={typeof currentVal === 'string' ? currentVal : ''}
          onChange={(e) =>
            updateNodeProps(node.id, { [field.key]: e.target.value })
          }
          className="focus-light w-full rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
          style={{ borderColor: 'var(--line-light)' }}
        />
      </div>
    );
  };

  const tabs: Array<{ id: InspectorTab; label: string }> = [
    { id: 'content', label: 'Content' },
    { id: 'style', label: 'Style' },
    { id: 'layout', label: 'Layout' },
    { id: 'advanced', label: 'Advanced' },
  ];

  const layoutMode: LayoutMode = node.layout?.mode ?? 'flow';

  return (
    <>
      <aside
        className="flex w-80 shrink-0 flex-col border-l bg-white"
        style={{ borderColor: 'var(--line-light)', color: 'var(--ink)' }}
      >
        <div
          className="flex items-center justify-between border-b px-4 py-3"
          style={{ borderColor: 'var(--line-light)' }}
        >
          <div>
            <p
              className="text-[10px] font-semibold uppercase tracking-[0.06em]"
              style={{ color: 'var(--muted-light)' }}
            >
              Selected Component
            </p>
            <p className="text-sm font-semibold">
              {def?.displayName ?? node.type}
            </p>
          </div>
          <span
            className="rounded-[4px] border px-2 py-0.5 text-[10px] font-semibold capitalize"
            style={{
              backgroundColor: 'var(--paper)',
              borderColor: 'var(--line-light)',
              color: 'var(--ink)',
            }}
          >
            {viewport}
          </span>
        </div>

        <div
          className="grid grid-cols-4 border-b p-1"
          style={{
            borderColor: 'var(--line-light)',
            backgroundColor: 'var(--paper)',
          }}
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setInspectorTab(tab.id)}
              className={`focus-light rounded-[4px] py-1.5 text-xs font-semibold transition-colors ${
                inspectorTab === tab.id
                  ? 'bg-[var(--forest)] text-[var(--lime)]'
                  : 'text-[var(--muted-light)] hover:text-[var(--ink)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          {inspectorTab === 'content' ? (
            <div className="space-y-4">
              {(def?.fields ?? []).length === 0 ? (
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: 'var(--muted-light)' }}
                >
                  This container groups child elements. Use Style or Layout tabs
                  to customize its appearance.
                </p>
              ) : (
                (def?.fields ?? []).map(renderContentField)
              )}
            </div>
          ) : null}

          {inspectorTab === 'style' ? (
            <div className="space-y-5">
              <div
                className="rounded-[4px] border px-3 py-2 text-[11px]"
                style={{
                  borderColor: 'var(--line-light)',
                  backgroundColor: 'var(--paper)',
                  color: 'var(--muted-light)',
                }}
              >
                Editing{' '}
                <strong
                  className="capitalize"
                  style={{ color: 'var(--ink)' }}
                >
                  {viewport === 'desktop'
                    ? 'Desktop (Base)'
                    : `${viewport} override`}
                </strong>
                {viewport !== 'desktop'
                  ? ' — changes here will not overwrite Desktop.'
                  : ''}
              </div>

              <div className="space-y-3">
                <h4
                  className="text-[11px] font-semibold uppercase tracking-[0.06em]"
                  style={{ color: 'var(--muted-light)' }}
                >
                  Colors
                </h4>
                {renderStyleInput('Text Color', 'color', 'color', undefined, '#10261c')}
                {renderStyleInput(
                  'Background Color',
                  'backgroundColor',
                  'color',
                  undefined,
                  '#ffffff',
                )}
              </div>

              {def?.supportsTypography ? (
                <div
                  className="space-y-3 border-t pt-4"
                  style={{ borderColor: 'var(--line-light)' }}
                >
                  <h4
                    className="text-[11px] font-semibold uppercase tracking-[0.06em]"
                    style={{ color: 'var(--muted-light)' }}
                  >
                    Typography
                  </h4>
                  {renderStyleInput('Font Family', 'fontFamily', 'select', [
                    { label: 'Inter', value: 'Inter, sans-serif' },
                    { label: 'Georgia (Serif)', value: 'Georgia, serif' },
                    { label: 'System UI', value: 'system-ui, sans-serif' },
                    { label: 'Monospace', value: 'monospace' },
                  ])}
                  <div className="grid grid-cols-2 gap-2">
                    {renderStyleInput('Font Size (px)', 'fontSize', 'number', undefined, '16')}
                    {renderStyleInput('Font Weight', 'fontWeight', 'select', [
                      { label: 'Regular (400)', value: '400' },
                      { label: 'Medium (500)', value: '500' },
                      { label: 'Semibold (600)', value: '600' },
                      { label: 'Bold (700)', value: '700' },
                    ])}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {renderStyleInput('Line Height', 'lineHeight', 'text', undefined, '1.5')}
                    {renderStyleInput('Text Align', 'textAlign', 'select', [
                      { label: 'Left', value: 'left' },
                      { label: 'Center', value: 'center' },
                      { label: 'Right', value: 'right' },
                    ])}
                  </div>
                </div>
              ) : null}

              <div
                className="space-y-3 border-t pt-4"
                style={{ borderColor: 'var(--line-light)' }}
              >
                <h4
                  className="text-[11px] font-semibold uppercase tracking-[0.06em]"
                  style={{ color: 'var(--muted-light)' }}
                >
                  Spacing (px)
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {renderStyleInput('Padding Top', 'paddingTop', 'number', undefined, '24')}
                  {renderStyleInput('Padding Bottom', 'paddingBottom', 'number', undefined, '24')}
                  {renderStyleInput('Padding Left', 'paddingLeft', 'number', undefined, '24')}
                  {renderStyleInput('Padding Right', 'paddingRight', 'number', undefined, '24')}
                  {renderStyleInput('Margin Top', 'marginTop', 'number', undefined, '0')}
                  {renderStyleInput('Margin Bottom', 'marginBottom', 'number', undefined, '0')}
                </div>
              </div>

              <div
                className="space-y-3 border-t pt-4"
                style={{ borderColor: 'var(--line-light)' }}
              >
                <h4
                  className="text-[11px] font-semibold uppercase tracking-[0.06em]"
                  style={{ color: 'var(--muted-light)' }}
                >
                  Border &amp; Effects
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {renderStyleInput('Radius (px)', 'borderRadius', 'number', undefined, '8')}
                  {renderStyleInput('Border Width', 'borderWidth', 'number', undefined, '0')}
                </div>
                {renderStyleInput('Border Color', 'borderColor', 'color', undefined, '#e4e4e7')}
                {renderStyleInput('Opacity (0-1)', 'opacity', 'text', undefined, '1')}
                {renderStyleInput('Shadow', 'boxShadow', 'select', [
                  { label: 'None', value: 'none' },
                  { label: 'Subtle', value: '0 1px 3px rgba(0,0,0,0.08)' },
                  { label: 'Elevated', value: '0 10px 25px rgba(0,0,0,0.12)' },
                ])}
              </div>
            </div>
          ) : null}

          {inspectorTab === 'layout' ? (
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold">
                  Layout Mode
                </label>
                <select
                  value={layoutMode}
                  onChange={(e) =>
                    updateNodeLayout(node.id, {
                      mode: e.target.value as LayoutMode,
                    })
                  }
                  className="focus-light w-full rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
                  style={{ borderColor: 'var(--line-light)' }}
                >
                  <option value="flow">Normal Flow</option>
                  <option value="flex">Flexbox</option>
                  <option value="grid">CSS Grid</option>
                  <option value="absolute">Absolute (Overlay)</option>
                </select>
              </div>

              {layoutMode === 'absolute' ? (
                <div className="space-y-3 rounded-[6px] border border-[#B45309]/40 bg-[#FFFBEB] p-3">
                  <div className="flex items-start gap-2 text-xs text-[#78350F]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
                    <p>
                      Absolute positioning can overflow on smaller screens. Verify
                      Tablet &amp; Mobile viewports.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-medium text-[#78350F]">
                        X Offset (px)
                      </label>
                      <input
                        type="number"
                        value={node.layout?.x ?? 0}
                        onChange={(e) =>
                          updateNodeLayout(node.id, {
                            x: Number(e.target.value),
                          })
                        }
                        className="mt-1 w-full rounded-[4px] border border-[#B45309]/40 bg-white px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#78350F]">
                        Y Offset (px)
                      </label>
                      <input
                        type="number"
                        value={node.layout?.y ?? 0}
                        onChange={(e) =>
                          updateNodeLayout(node.id, {
                            y: Number(e.target.value),
                          })
                        }
                        className="mt-1 w-full rounded-[4px] border border-[#B45309]/40 bg-white px-2 py-1 text-xs"
                      />
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="space-y-1">
                <label className="block text-xs font-semibold">
                  Container Width
                </label>
                <select
                  value={node.layout?.containerWidth ?? 'contained'}
                  onChange={(e) =>
                    updateNodeLayout(node.id, {
                      containerWidth: e.target.value as 'contained' | 'full',
                    })
                  }
                  className="focus-light w-full rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
                  style={{ borderColor: 'var(--line-light)' }}
                >
                  <option value="contained">Contained (Max Width)</option>
                  <option value="full">Full Width</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">
                    Direction
                  </label>
                  <select
                    value={node.layout?.flexDirection ?? 'column'}
                    onChange={(e) =>
                      updateNodeLayout(node.id, {
                        flexDirection: e.target.value as 'row' | 'column',
                      })
                    }
                    className="focus-light w-full rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
                    style={{ borderColor: 'var(--line-light)' }}
                  >
                    <option value="column">Stack (Column)</option>
                    <option value="row">Row</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold">Gap (px)</label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={node.layout?.gap ?? 16}
                    onChange={(e) =>
                      updateNodeLayout(node.id, { gap: Number(e.target.value) })
                    }
                    className="focus-light w-full rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
                    style={{ borderColor: 'var(--line-light)' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold">
                    Justify Content
                  </label>
                  <select
                    value={node.layout?.justifyContent ?? 'flex-start'}
                    onChange={(e) =>
                      updateNodeLayout(node.id, {
                        justifyContent: e.target.value,
                      })
                    }
                    className="focus-light w-full rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
                    style={{ borderColor: 'var(--line-light)' }}
                  >
                    <option value="flex-start">Start</option>
                    <option value="center">Center</option>
                    <option value="flex-end">End</option>
                    <option value="space-between">Space Between</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold">
                    Align Items
                  </label>
                  <select
                    value={node.layout?.alignItems ?? 'stretch'}
                    onChange={(e) =>
                      updateNodeLayout(node.id, { alignItems: e.target.value })
                    }
                    className="focus-light w-full rounded-[4px] border bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[var(--forest)]"
                    style={{ borderColor: 'var(--line-light)' }}
                  >
                    <option value="stretch">Stretch</option>
                    <option value="flex-start">Top / Start</option>
                    <option value="center">Middle / Center</option>
                    <option value="flex-end">Bottom / End</option>
                  </select>
                </div>
              </div>

              {renderStyleInput('Min Height (px)', 'minHeight', 'number', undefined, '0')}
            </div>
          ) : null}

          {inspectorTab === 'advanced' ? (
            <div className="space-y-5">
              <div>
                <h4
                  className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em]"
                  style={{ color: 'var(--muted-light)' }}
                >
                  Responsive Visibility
                </h4>
                <div className="space-y-2">
                  {(['desktop', 'tablet', 'mobile'] as ResponsiveBreakpoint[]).map(
                    (bp) => {
                      const isHidden = Boolean(node.hidden?.[bp]);
                      return (
                        <label
                          key={bp}
                          className="flex items-center justify-between rounded-[4px] border px-3 py-2 text-xs font-medium"
                          style={{ borderColor: 'var(--line-light)' }}
                        >
                          <span className="capitalize">Visible on {bp}</span>
                          <input
                            type="checkbox"
                            checked={!isHidden}
                            onChange={() => toggleNodeVisibility(node.id, bp)}
                            className="h-4 w-4 accent-[var(--forest)]"
                          />
                        </label>
                      );
                    },
                  )}
                </div>
              </div>

              <div
                className="space-y-2 border-t pt-4"
                style={{ borderColor: 'var(--line-light)' }}
              >
                <h4
                  className="text-[11px] font-semibold uppercase tracking-[0.06em]"
                  style={{ color: 'var(--muted-light)' }}
                >
                  Element Actions
                </h4>
                <button
                  type="button"
                  onClick={() => duplicateNode(node.id)}
                  className="focus-light flex w-full items-center justify-center gap-2 rounded-[4px] border bg-white px-3 py-2 text-xs font-semibold transition-colors hover:bg-[var(--paper)]"
                  style={{ borderColor: 'var(--line-light)' }}
                >
                  <Copy className="h-3.5 w-3.5" />
                  Duplicate Component
                </button>
                <button
                  type="button"
                  onClick={() => deleteNode(node.id)}
                  className="focus-light flex w-full items-center justify-center gap-2 rounded-[4px] border border-[#9E2A2B]/30 bg-[#FDF2F2] px-3 py-2 text-xs font-semibold text-[#8B1E20] hover:bg-[#FCE8E8]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Component
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </aside>

      {mediaFieldTarget ? (
        <AssetPickerModal
          websiteId={websiteId}
          mediaKind={mediaFieldTarget.mediaKind}
          currentUrl={mediaFieldTarget.currentUrl}
          onSelect={(asset) => {
            updateNodeProps(mediaFieldTarget.nodeId, {
              [mediaFieldTarget.fieldKey]: asset.publicUrl,
            });
          }}
          onClose={() => setMediaFieldTarget(null)}
        />
      ) : null}
    </>
  );
}
