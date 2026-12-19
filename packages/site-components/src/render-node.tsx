'use client';

import React, { useState, type CSSProperties, type MouseEvent } from 'react';
import {
  isNodeHiddenAtBreakpoint,
  resolveNodeStyles,
  type EditorDocument,
  type EditorNode,
  type ResponsiveBreakpoint,
  type StyleMap,
  type WebsiteThemeConfig,
} from '@website-builder/editor-schema';

export interface SiteRendererProps {
  document: EditorDocument;
  theme?: WebsiteThemeConfig;
  breakpoint?: ResponsiveBreakpoint;
  isEditorMode?: boolean;
  selectedNodeId?: string | null;
  hoveredNodeId?: string | null;
  onSelectNode?: (nodeId: string) => void;
  onHoverNode?: (nodeId: string | null) => void;
  siteBasePath?: string;
}

/**
 * Prevents unsafe URI schemes such as javascript: or data: in user-authored links.
 */
export function sanitizeHref(raw: unknown): string {
  if (typeof raw !== 'string') {
    return '#';
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return '#';
  }
  if (
    trimmed.startsWith('#') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:')
  ) {
    return trimmed;
  }
  return '#';
}

function resolveLinkHref(raw: unknown, siteBasePath?: string): string {
  const safe = sanitizeHref(raw);
  if (
    siteBasePath &&
    safe.startsWith('/') &&
    !safe.startsWith('//')
  ) {
    const cleanBase = siteBasePath.replace(/\/+$/, '');
    return safe === '/' ? cleanBase : `${cleanBase}${safe}`;
  }
  return safe;
}

function toCssProperties(styles: StyleMap): CSSProperties {
  const css: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(styles)) {
    if (value !== undefined && value !== '') {
      css[key] = value;
    }
  }
  return css as CSSProperties;
}

function str(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : fallback;
}

function num(val: unknown, fallback: number): number {
  if (typeof val === 'number' && !Number.isNaN(val)) {
    return val;
  }
  if (typeof val === 'string') {
    const parsed = Number(val);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }
  return fallback;
}

function NodeWrapper({
  node,
  isEditorMode,
  selectedNodeId,
  hoveredNodeId,
  onSelectNode,
  onHoverNode,
  children,
}: {
  node: EditorNode;
  isEditorMode?: boolean;
  selectedNodeId?: string | null;
  hoveredNodeId?: string | null;
  onSelectNode?: (nodeId: string) => void;
  onHoverNode?: (nodeId: string | null) => void;
  children: React.ReactNode;
}) {
  if (!isEditorMode) {
    return <>{children}</>;
  }

  const isSelected = selectedNodeId === node.id;
  const isHovered = hoveredNodeId === node.id && !isSelected;

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    onSelectNode?.(node.id);
  };

  const handleMouseOver = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    onHoverNode?.(node.id);
  };

  const handleMouseOut = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    onHoverNode?.(null);
  };

  return (
    <div
      data-editor-node-id={node.id}
      data-editor-node-type={node.type}
      onClick={handleClick}
      onMouseOver={handleMouseOver}
      onMouseOut={handleMouseOut}
      style={{
        position: node.layout?.mode === 'absolute' ? 'absolute' : 'relative',
        left: node.layout?.mode === 'absolute' ? node.layout.x : undefined,
        top: node.layout?.mode === 'absolute' ? node.layout.y : undefined,
        width: node.layout?.width,
        height: node.layout?.height,
        outline: isSelected
          ? '2px solid #2563eb'
          : isHovered
            ? '1px dashed #60a5fa'
            : '1px solid transparent',
        outlineOffset: '-1px',
        cursor: 'pointer',
        transition: 'outline-color 120ms ease',
      }}
    >
      {isSelected ? (
        <span
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            zIndex: 30,
            backgroundColor: '#2563eb',
            color: '#ffffff',
            fontSize: '10px',
            fontWeight: 600,
            lineHeight: 1,
            padding: '3px 6px',
            borderBottomRightRadius: '4px',
            pointerEvents: 'none',
          }}
        >
          {node.type}
        </span>
      ) : null}
      {children}
    </div>
  );
}

function FAQBlock({
  node,
  resolvedStyles,
}: {
  node: EditorNode;
  resolvedStyles: StyleMap;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const items = Array.isArray(node.props.items)
    ? (node.props.items as Array<{ question?: string; answer?: string }>)
    : [];

  return (
    <section style={toCssProperties(resolvedStyles)}>
      <div style={{ maxWidth: 820, margin: '0 auto' }}>
        <h2
          style={{
            fontSize: 30,
            fontWeight: 600,
            marginBottom: 28,
            letterSpacing: '-0.02em',
          }}
        >
          {str(node.props.title, 'Frequently asked questions')}
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map((item, index) => {
            const isOpen = openIdx === index;
            return (
              <div
                key={`${item.question ?? 'faq'}-${index}`}
                style={{
                  border: '1px solid rgba(113,113,122,0.22)',
                  borderRadius: 12,
                  backgroundColor: 'rgba(255,255,255,0.85)',
                  overflow: 'hidden',
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : index)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '16px 20px',
                    textAlign: 'left',
                    fontSize: 16,
                    fontWeight: 600,
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'inherit',
                  }}
                >
                  <span>{item.question ?? 'Question'}</span>
                  <span style={{ fontSize: 18 }}>{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen ? (
                  <div
                    style={{
                      padding: '0 20px 18px',
                      fontSize: 15,
                      lineHeight: 1.6,
                      opacity: 0.8,
                    }}
                  >
                    {item.answer ?? ''}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function RenderSingleNode({
  node,
  theme,
  breakpoint,
  isEditorMode,
  selectedNodeId,
  hoveredNodeId,
  onSelectNode,
  onHoverNode,
  siteBasePath,
  contentWidth,
}: {
  node: EditorNode;
  theme?: WebsiteThemeConfig;
  breakpoint: ResponsiveBreakpoint;
  isEditorMode?: boolean;
  selectedNodeId?: string | null;
  hoveredNodeId?: string | null;
  onSelectNode?: (nodeId: string) => void;
  onHoverNode?: (nodeId: string | null) => void;
  siteBasePath?: string;
  contentWidth: number;
}) {
  if (isNodeHiddenAtBreakpoint(node, breakpoint)) {
    if (!isEditorMode) {
      return null;
    }
    return (
      <NodeWrapper
        node={node}
        isEditorMode={isEditorMode}
        selectedNodeId={selectedNodeId}
        hoveredNodeId={hoveredNodeId}
        onSelectNode={onSelectNode}
        onHoverNode={onHoverNode}
      >
        <div
          style={{
            padding: '10px 16px',
            border: '1px dashed #a1a1aa',
            backgroundColor: '#f4f4f5',
            color: '#71717a',
            fontSize: 12,
          }}
        >
          {node.type} (Hidden on {breakpoint})
        </div>
      </NodeWrapper>
    );
  }

  const resolvedStyles = resolveNodeStyles(node, breakpoint);
  const css = toCssProperties(resolvedStyles);
  const isMobile = breakpoint === 'mobile';
  const accentColor = theme?.colors?.accent ?? '#2563eb';

  const renderChildren = () =>
    (node.children ?? []).map((child) => (
      <RenderSingleNode
        key={child.id}
        node={child}
        theme={theme}
        breakpoint={breakpoint}
        isEditorMode={isEditorMode}
        selectedNodeId={selectedNodeId}
        hoveredNodeId={hoveredNodeId}
        onSelectNode={onSelectNode}
        onHoverNode={onHoverNode}
        siteBasePath={siteBasePath}
        contentWidth={contentWidth}
      />
    ));

  let content: React.ReactNode = null;

  switch (node.type) {
    case 'Header': {
      const links = Array.isArray(node.props.links)
        ? (node.props.links as Array<{ label?: string; href?: string }>)
        : [];
      content = (
        <header
          style={{
            ...css,
            borderBottom: '1px solid rgba(113,113,122,0.16)',
          }}
        >
          <div
            style={{
              maxWidth: contentWidth,
              margin: '0 auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              flexWrap: 'wrap',
            }}
          >
            <a
              href={resolveLinkHref('/', siteBasePath)}
              onClick={isEditorMode ? (e) => e.preventDefault() : undefined}
              style={{
                fontWeight: 700,
                fontSize: 18,
                letterSpacing: '-0.02em',
                color: 'inherit',
                textDecoration: 'none',
              }}
            >
              {str(node.props.brandName, 'Brand')}
            </a>

            {!isMobile ? (
              <nav style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                {links.map((link, idx) => (
                  <a
                    key={`${link.label ?? 'nav'}-${idx}`}
                    href={resolveLinkHref(link.href, siteBasePath)}
                    onClick={
                      isEditorMode ? (e) => e.preventDefault() : undefined
                    }
                    style={{
                      fontSize: 14,
                      fontWeight: 500,
                      color: 'inherit',
                      opacity: 0.8,
                      textDecoration: 'none',
                    }}
                  >
                    {link.label ?? 'Link'}
                  </a>
                ))}
              </nav>
            ) : null}

            {str(node.props.ctaLabel) ? (
              <a
                href={resolveLinkHref(node.props.ctaHref, siteBasePath)}
                onClick={isEditorMode ? (e) => e.preventDefault() : undefined}
                style={{
                  backgroundColor: accentColor,
                  color: '#ffffff',
                  fontSize: 13,
                  fontWeight: 600,
                  padding: '9px 16px',
                  borderRadius: 8,
                  textDecoration: 'none',
                }}
              >
                {str(node.props.ctaLabel)}
              </a>
            ) : null}
          </div>
        </header>
      );
      break;
    }

    case 'Hero': {
      const mediaType = str(node.props.backgroundMediaType, 'none');
      const imageUrl = str(node.props.backgroundImageUrl);
      const videoUrl = str(node.props.backgroundVideoUrl);
      const posterUrl = str(node.props.backgroundPosterUrl) || imageUrl;
      const fit = str(node.props.backgroundFit, 'cover') as 'cover' | 'contain';
      const pos = str(node.props.backgroundPosition, 'center');
      const overlayColor = str(node.props.overlayColor, '#09090b');
      const overlayOpacity = num(node.props.overlayOpacity, 0.45);
      const textAlign = str(node.props.textAlign, 'left') as
        | 'left'
        | 'center'
        | 'right';

      content = (
        <section
          style={{
            ...css,
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {mediaType === 'image' && imageUrl ? (
            <img
              src={imageUrl}
              alt={str(node.props.headline, 'Hero background')}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: fit,
                objectPosition: pos,
                zIndex: 0,
              }}
            />
          ) : null}

          {mediaType === 'video' && videoUrl ? (
            <video
              src={isMobile && posterUrl ? undefined : videoUrl}
              poster={posterUrl || undefined}
              autoPlay
              muted
              loop
              playsInline
              preload={isMobile ? 'none' : 'metadata'}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: fit,
                objectPosition: pos,
                zIndex: 0,
              }}
            />
          ) : null}

          {mediaType === 'video' && isMobile && posterUrl ? (
            <img
              src={posterUrl}
              alt={str(node.props.headline, 'Hero background')}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: fit,
                objectPosition: pos,
                zIndex: 0,
              }}
            />
          ) : null}

          {(mediaType === 'image' || mediaType === 'video') ? (
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: overlayColor,
                opacity: overlayOpacity,
                zIndex: 1,
              }}
            />
          ) : null}

          <div
            style={{
              position: 'relative',
              zIndex: 2,
              maxWidth: contentWidth,
              width: '100%',
              margin: '0 auto',
              textAlign,
            }}
          >
            <div
              style={{
                maxWidth: 740,
                margin: textAlign === 'center' ? '0 auto' : undefined,
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
              }}
            >
              {str(node.props.eyebrow) ? (
                <p
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    opacity: 0.85,
                  }}
                >
                  {str(node.props.eyebrow)}
                </p>
              ) : null}

              <h1
                style={{
                  fontSize: isMobile ? 32 : 52,
                  fontWeight: 700,
                  lineHeight: 1.1,
                  letterSpacing: '-0.025em',
                }}
              >
                {str(node.props.headline, 'Hero Headline')}
              </h1>

              {str(node.props.subheadline) ? (
                <p
                  style={{
                    fontSize: isMobile ? 16 : 19,
                    lineHeight: 1.6,
                    opacity: 0.9,
                  }}
                >
                  {str(node.props.subheadline)}
                </p>
              ) : null}

              {node.children && node.children.length > 0 ? (
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 12,
                    marginTop: 6,
                    justifyContent:
                      textAlign === 'center' ? 'center' : 'flex-start',
                  }}
                >
                  {renderChildren()}
                </div>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 12,
                    marginTop: 6,
                    justifyContent:
                      textAlign === 'center' ? 'center' : 'flex-start',
                  }}
                >
                  {str(node.props.primaryCtaLabel) ? (
                    <a
                      href={resolveLinkHref(
                        node.props.primaryCtaHref,
                        siteBasePath,
                      )}
                      onClick={
                        isEditorMode ? (e) => e.preventDefault() : undefined
                      }
                      style={{
                        backgroundColor: accentColor,
                        color: '#ffffff',
                        padding: '12px 22px',
                        borderRadius: 10,
                        fontSize: 15,
                        fontWeight: 600,
                        textDecoration: 'none',
                      }}
                    >
                      {str(node.props.primaryCtaLabel)}
                    </a>
                  ) : null}
                  {str(node.props.secondaryCtaLabel) ? (
                    <a
                      href={resolveLinkHref(
                        node.props.secondaryCtaHref,
                        siteBasePath,
                      )}
                      onClick={
                        isEditorMode ? (e) => e.preventDefault() : undefined
                      }
                      style={{
                        border: '1px solid rgba(255,255,255,0.45)',
                        color: '#ffffff',
                        padding: '12px 22px',
                        borderRadius: 10,
                        fontSize: 15,
                        fontWeight: 500,
                        textDecoration: 'none',
                      }}
                    >
                      {str(node.props.secondaryCtaLabel)}
                    </a>
                  ) : null}
                </div>
              )}
            </div>
          </div>
        </section>
      );
      break;
    }

    case 'Section': {
      const containerWidth = node.layout?.containerWidth ?? 'contained';
      content = (
        <section style={css}>
          <div
            style={{
              maxWidth: containerWidth === 'full' ? '100%' : contentWidth,
              margin: '0 auto',
              display: 'flex',
              flexDirection: node.layout?.flexDirection ?? 'column',
              gap: node.layout?.gap ?? 20,
            }}
          >
            {renderChildren()}
          </div>
        </section>
      );
      break;
    }

    case 'Container': {
      content = (
        <div
          style={{
            ...css,
            display: node.layout?.mode === 'grid' ? 'grid' : 'flex',
            flexDirection: node.layout?.flexDirection ?? 'column',
            flexWrap: node.layout?.flexWrap,
            justifyContent: node.layout?.justifyContent,
            alignItems: node.layout?.alignItems,
            gap: node.layout?.gap ?? 16,
          }}
        >
          {renderChildren()}
        </div>
      );
      break;
    }

    case 'Columns':
    case 'Grid': {
      const cols = isMobile ? 1 : num(node.props.columns, 2);
      content = (
        <div
          style={{
            ...css,
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap: node.layout?.gap ?? 24,
          }}
        >
          {renderChildren()}
        </div>
      );
      break;
    }

    case 'Spacer': {
      content = <div style={{ height: num(node.props.height, 32) }} />;
      break;
    }

    case 'Divider': {
      content = (
        <hr
          style={{
            border: 'none',
            borderTop: `${num(node.props.thickness, 1)}px solid ${str(node.props.color, '#e4e4e7')}`,
            margin: '16px 0',
          }}
        />
      );
      break;
    }

    case 'Heading': {
      const level = str(node.props.level, 'h2');
      const Tag = (
        ['h1', 'h2', 'h3', 'h4'].includes(level) ? level : 'h2'
      ) as 'h1' | 'h2' | 'h3' | 'h4';
      content = (
        <Tag
          style={{
            margin: 0,
            letterSpacing: '-0.02em',
            ...css,
          }}
        >
          {str(node.props.text, 'Heading')}
        </Tag>
      );
      break;
    }

    case 'Paragraph': {
      content = (
        <p style={{ margin: 0, ...css }}>
          {str(node.props.text, 'Paragraph text')}
        </p>
      );
      break;
    }

    case 'RichText': {
      const blocks = Array.isArray(node.props.blocks)
        ? (node.props.blocks as Array<{ text?: string }>)
        : [];
      content = (
        <div style={css}>
          {blocks.map((block, i) => (
            <p key={i} style={{ marginBottom: 10 }}>
              {block.text ?? ''}
            </p>
          ))}
        </div>
      );
      break;
    }

    case 'Image': {
      const aspect = str(node.props.aspectRatio, '16/9');
      content = (
        <img
          src={str(node.props.src)}
          alt={str(node.props.alt, 'Image')}
          loading="lazy"
          style={{
            width: '100%',
            display: 'block',
            aspectRatio: aspect === 'auto' ? undefined : aspect,
            objectFit: (str(resolvedStyles.objectFit, 'cover') as 'cover' | 'contain'),
            ...css,
          }}
        />
      );
      break;
    }

    case 'Video': {
      const videoSrc = str(node.props.src);
      const poster = str(node.props.posterUrl);
      content = videoSrc ? (
        <video
          src={videoSrc}
          poster={poster || undefined}
          autoPlay={Boolean(node.props.autoplay)}
          loop={Boolean(node.props.loop)}
          muted={node.props.muted !== false}
          controls={node.props.controls !== false}
          playsInline
          style={{ width: '100%', display: 'block', ...css }}
        />
      ) : (
        <div
          style={{
            padding: 32,
            borderRadius: 12,
            border: '1px dashed #d4d4d8',
            textAlign: 'center',
            fontSize: 13,
            color: '#71717a',
          }}
        >
          Select or upload a video in the inspector
        </div>
      );
      break;
    }

    case 'Button': {
      const align = str(node.props.align, 'left');
      const fullWidth = Boolean(node.props.fullWidth);
      const variant = str(node.props.variant, 'solid');
      const justify =
        align === 'center'
          ? 'center'
          : align === 'right'
            ? 'flex-end'
            : 'flex-start';

      const buttonStyle: CSSProperties = {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: fullWidth ? '100%' : 'auto',
        textDecoration: 'none',
        cursor: 'pointer',
        ...css,
        ...(variant === 'outline'
          ? {
              backgroundColor: 'transparent',
              border: `1px solid ${str(resolvedStyles.backgroundColor, '#18181b')}`,
              color: str(resolvedStyles.backgroundColor, '#18181b'),
            }
          : variant === 'ghost'
            ? {
                backgroundColor: 'transparent',
                color: str(resolvedStyles.backgroundColor, '#18181b'),
              }
            : {}),
      };

      content = (
        <div style={{ display: 'flex', justifyContent: justify, width: '100%' }}>
          <a
            href={resolveLinkHref(node.props.href, siteBasePath)}
            onClick={isEditorMode ? (e) => e.preventDefault() : undefined}
            style={buttonStyle}
          >
            {str(node.props.label, 'Button')}
          </a>
        </div>
      );
      break;
    }

    case 'FeatureGrid': {
      const items = Array.isArray(node.props.items)
        ? (node.props.items as Array<{ title?: string; description?: string }>)
        : [];
      const cols = isMobile ? 1 : num(node.props.columns, 3);
      content = (
        <section id="features" style={css}>
          <div style={{ maxWidth: contentWidth, margin: '0 auto' }}>
            <div style={{ maxWidth: 640, marginBottom: 40 }}>
              {str(node.props.eyebrow) ? (
                <p
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: accentColor,
                    marginBottom: 8,
                  }}
                >
                  {str(node.props.eyebrow)}
                </p>
              ) : null}
              <h2
                style={{
                  fontSize: isMobile ? 26 : 34,
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  marginBottom: 10,
                }}
              >
                {str(node.props.title, 'Features')}
              </h2>
              {str(node.props.subtitle) ? (
                <p style={{ fontSize: 16, opacity: 0.75, lineHeight: 1.6 }}>
                  {str(node.props.subtitle)}
                </p>
              ) : null}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                gap: 24,
              }}
            >
              {items.map((item, idx) => (
                <div
                  key={`${item.title ?? 'feat'}-${idx}`}
                  style={{
                    backgroundColor: '#ffffff',
                    color: '#09090b',
                    border: '1px solid rgba(113,113,122,0.16)',
                    borderRadius: 16,
                    padding: 24,
                  }}
                >
                  <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>
                    {item.title ?? 'Feature'}
                  </h3>
                  <p style={{ fontSize: 15, color: '#52525b', lineHeight: 1.6 }}>
                    {item.description ?? ''}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
      break;
    }

    case 'ServiceCard': {
      content = (
        <div style={css}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              marginBottom: 8,
            }}
          >
            <h3 style={{ fontSize: 18, fontWeight: 600 }}>
              {str(node.props.title, 'Service')}
            </h3>
            {str(node.props.price) ? (
              <span style={{ fontWeight: 600, color: accentColor }}>
                {str(node.props.price)}
              </span>
            ) : null}
          </div>
          <p style={{ fontSize: 15, opacity: 0.75, lineHeight: 1.6 }}>
            {str(node.props.description)}
          </p>
        </div>
      );
      break;
    }

    case 'Gallery': {
      const images = Array.isArray(node.props.images)
        ? (node.props.images as Array<{ url?: string; alt?: string }>)
        : [];
      content = (
        <section style={css}>
          <div style={{ maxWidth: contentWidth, margin: '0 auto' }}>
            <h2
              style={{
                fontSize: isMobile ? 24 : 30,
                fontWeight: 600,
                marginBottom: 28,
                letterSpacing: '-0.02em',
              }}
            >
              {str(node.props.title, 'Gallery')}
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: isMobile
                  ? '1fr'
                  : 'repeat(3, minmax(0, 1fr))',
                gap: 20,
              }}
            >
              {images.map((img, i) => (
                <img
                  key={i}
                  src={img.url ?? ''}
                  alt={img.alt ?? 'Showcase'}
                  loading="lazy"
                  style={{
                    width: '100%',
                    aspectRatio: '4 / 3',
                    objectFit: 'cover',
                    borderRadius: 14,
                  }}
                />
              ))}
            </div>
          </div>
        </section>
      );
      break;
    }

    case 'TestimonialSlider': {
      const items = Array.isArray(node.props.items)
        ? (node.props.items as Array<{
            quote?: string;
            author?: string;
            role?: string;
          }>)
        : [];
      content = (
        <section style={css}>
          <div style={{ maxWidth: contentWidth, margin: '0 auto' }}>
            <h2
              style={{
                fontSize: isMobile ? 24 : 30,
                fontWeight: 600,
                marginBottom: 28,
                letterSpacing: '-0.02em',
              }}
            >
              {str(node.props.title, 'Testimonials')}
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: isMobile
                  ? '1fr'
                  : 'repeat(2, minmax(0, 1fr))',
                gap: 24,
              }}
            >
              {items.map((item, idx) => (
                <blockquote
                  key={idx}
                  style={{
                    margin: 0,
                    backgroundColor: '#ffffff',
                    color: '#09090b',
                    border: '1px solid rgba(113,113,122,0.16)',
                    borderRadius: 16,
                    padding: 28,
                  }}
                >
                  <p style={{ fontSize: 16, lineHeight: 1.65, marginBottom: 16 }}>
                    &ldquo;{item.quote ?? ''}&rdquo;
                  </p>
                  <footer style={{ fontSize: 14 }}>
                    <strong>{item.author ?? ''}</strong>
                    {item.role ? (
                      <span style={{ color: '#71717a' }}> · {item.role}</span>
                    ) : null}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      );
      break;
    }

    case 'PricingTable': {
      const plans = Array.isArray(node.props.plans)
        ? (node.props.plans as Array<{
            name?: string;
            price?: string;
            period?: string;
            highlighted?: boolean;
            features?: string[];
            ctaLabel?: string;
          }>)
        : [];
      content = (
        <section style={css}>
          <div style={{ maxWidth: 960, margin: '0 auto' }}>
            <h2
              style={{
                fontSize: isMobile ? 26 : 32,
                fontWeight: 700,
                marginBottom: 32,
                letterSpacing: '-0.02em',
              }}
            >
              {str(node.props.title, 'Pricing')}
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: isMobile
                  ? '1fr'
                  : `repeat(${Math.min(3, Math.max(1, plans.length))}, minmax(0, 1fr))`,
                gap: 24,
              }}
            >
              {plans.map((plan, idx) => (
                <div
                  key={idx}
                  style={{
                    backgroundColor: '#ffffff',
                    color: '#09090b',
                    border: plan.highlighted
                      ? `2px solid ${accentColor}`
                      : '1px solid rgba(113,113,122,0.2)',
                    borderRadius: 16,
                    padding: 28,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <h3 style={{ fontSize: 18, fontWeight: 600 }}>
                      {plan.name ?? 'Plan'}
                    </h3>
                    <div style={{ marginTop: 12, display: 'flex', alignItems: 'baseline', gap: 6 }}>
                      <span style={{ fontSize: 34, fontWeight: 700 }}>
                        {plan.price ?? '$0'}
                      </span>
                      <span style={{ fontSize: 13, color: '#71717a' }}>
                        {plan.period ?? ''}
                      </span>
                    </div>
                    <ul style={{ marginTop: 20, paddingLeft: 18, fontSize: 14, color: '#3f3f46', lineHeight: 1.9 }}>
                      {(plan.features ?? []).map((feat, fIdx) => (
                        <li key={fIdx}>{feat}</li>
                      ))}
                    </ul>
                  </div>
                  <a
                    href={resolveLinkHref('#contact', siteBasePath)}
                    onClick={isEditorMode ? (e) => e.preventDefault() : undefined}
                    style={{
                      marginTop: 24,
                      display: 'block',
                      textAlign: 'center',
                      padding: '10px 16px',
                      borderRadius: 8,
                      fontSize: 14,
                      fontWeight: 600,
                      textDecoration: 'none',
                      backgroundColor: plan.highlighted ? accentColor : '#18181b',
                      color: '#ffffff',
                    }}
                  >
                    {plan.ctaLabel ?? 'Select'}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
      break;
    }

    case 'FAQAccordion': {
      content = <FAQBlock node={node} resolvedStyles={resolvedStyles} />;
      break;
    }

    case 'CTASection': {
      content = (
        <section style={css}>
          <div style={{ maxWidth: 720, margin: '0 auto' }}>
            <h2
              style={{
                fontSize: isMobile ? 28 : 36,
                fontWeight: 700,
                letterSpacing: '-0.02em',
                marginBottom: 12,
              }}
            >
              {str(node.props.headline, 'Ready to start?')}
            </h2>
            {str(node.props.description) ? (
              <p style={{ fontSize: 17, opacity: 0.85, marginBottom: 24, lineHeight: 1.6 }}>
                {str(node.props.description)}
              </p>
            ) : null}
            {str(node.props.buttonLabel) ? (
              <a
                href={resolveLinkHref(node.props.buttonHref, siteBasePath)}
                onClick={isEditorMode ? (e) => e.preventDefault() : undefined}
                style={{
                  display: 'inline-block',
                  backgroundColor: accentColor,
                  color: '#ffffff',
                  padding: '12px 24px',
                  borderRadius: 10,
                  fontSize: 15,
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                {str(node.props.buttonLabel)}
              </a>
            ) : null}
          </div>
        </section>
      );
      break;
    }

    case 'ContactSection': {
      content = (
        <section id="contact" style={css}>
          <div
            style={{
              maxWidth: contentWidth,
              margin: '0 auto',
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : '1.1fr 1fr',
              gap: 32,
              alignItems: 'start',
            }}
          >
            <div>
              <h2
                style={{
                  fontSize: isMobile ? 26 : 32,
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  marginBottom: 10,
                }}
              >
                {str(node.props.title, 'Contact Us')}
              </h2>
              <p style={{ fontSize: 16, opacity: 0.75, lineHeight: 1.6 }}>
                {str(node.props.subtitle)}
              </p>
            </div>
            <div
              style={{
                backgroundColor: '#ffffff',
                color: '#09090b',
                border: '1px solid rgba(113,113,122,0.18)',
                borderRadius: 16,
                padding: 24,
                display: 'grid',
                gap: 12,
                fontSize: 14,
              }}
            >
              <div>
                <strong style={{ display: 'block', color: '#71717a', fontSize: 12 }}>
                  EMAIL
                </strong>
                <span>{str(node.props.email)}</span>
              </div>
              <div>
                <strong style={{ display: 'block', color: '#71717a', fontSize: 12 }}>
                  PHONE
                </strong>
                <span>{str(node.props.phone)}</span>
              </div>
              <div>
                <strong style={{ display: 'block', color: '#71717a', fontSize: 12 }}>
                  ADDRESS
                </strong>
                <span>{str(node.props.address)}</span>
              </div>
              <div>
                <strong style={{ display: 'block', color: '#71717a', fontSize: 12 }}>
                  HOURS
                </strong>
                <span>{str(node.props.hours)}</span>
              </div>
            </div>
          </div>
        </section>
      );
      break;
    }

    case 'Footer': {
      content = (
        <footer style={css}>
          <div
            style={{
              maxWidth: contentWidth,
              margin: '0 auto',
              display: 'flex',
              flexDirection: isMobile ? 'column' : 'row',
              justifyContent: 'space-between',
              alignItems: isMobile ? 'flex-start' : 'center',
              gap: 16,
            }}
          >
            <div>
              <p style={{ color: '#ffffff', fontWeight: 600, fontSize: 16 }}>
                {str(node.props.brandName, 'Brand')}
              </p>
              {str(node.props.tagline) ? (
                <p style={{ fontSize: 13, marginTop: 4, opacity: 0.8 }}>
                  {str(node.props.tagline)}
                </p>
              ) : null}
            </div>
            <p style={{ fontSize: 13, opacity: 0.75 }}>
              {str(node.props.copyright)}
            </p>
          </div>
        </footer>
      );
      break;
    }

    default:
      content = (
        <div style={{ padding: 16, border: '1px dashed #d4d4d8' }}>
          Unsupported component: {node.type}
        </div>
      );
  }

  return (
    <NodeWrapper
      node={node}
      isEditorMode={isEditorMode}
      selectedNodeId={selectedNodeId}
      hoveredNodeId={hoveredNodeId}
      onSelectNode={onSelectNode}
      onHoverNode={onHoverNode}
    >
      {content}
    </NodeWrapper>
  );
}

export function SiteDocumentRenderer({
  document,
  theme,
  breakpoint = 'desktop',
  isEditorMode = false,
  selectedNodeId,
  hoveredNodeId,
  onSelectNode,
  onHoverNode,
  siteBasePath,
}: SiteRendererProps) {
  const contentWidth =
    document.pageSettings?.contentWidth ?? theme?.contentWidth ?? 1200;
  const pageBg =
    document.pageSettings?.backgroundColor ??
    theme?.colors?.background ??
    '#ffffff';
  const bodyFont = theme?.fonts?.body ?? 'Inter, system-ui, sans-serif';

  return (
    <div
      onClick={
        isEditorMode
          ? (event) => {
              if (event.target === event.currentTarget) {
                onSelectNode?.(document.root.id);
              }
            }
          : undefined
      }
      style={{
        minHeight: '100%',
        backgroundColor: pageBg,
        color: theme?.colors?.text ?? '#09090b',
        fontFamily: bodyFont,
        position: 'relative',
      }}
    >
      {document.root.children.map((node) => (
        <RenderSingleNode
          key={node.id}
          node={node}
          theme={theme}
          breakpoint={breakpoint}
          isEditorMode={isEditorMode}
          selectedNodeId={selectedNodeId}
          hoveredNodeId={hoveredNodeId}
          onSelectNode={onSelectNode}
          onHoverNode={onHoverNode}
          siteBasePath={siteBasePath}
          contentWidth={contentWidth}
        />
      ))}
    </div>
  );
}
