import type { LayoutMode, StyleMap } from './types';

export type ComponentCategory =
  | 'structure'
  | 'content'
  | 'actions'
  | 'business';

export type InspectorFieldType =
  | 'text'
  | 'textarea'
  | 'select'
  | 'color'
  | 'number'
  | 'url'
  | 'boolean'
  | 'media'
  | 'list';

export interface InspectorFieldDef {
  key: string;
  label: string;
  type: InspectorFieldType;
  options?: Array<{ label: string; value: string }>;
  placeholder?: string;
  mediaKind?: 'image' | 'video' | 'any';
  showWhen?: { field: string; equals: unknown };
}

export interface ComponentDefinition {
  type: string;
  displayName: string;
  category: ComponentCategory;
  description: string;
  defaultProps: Record<string, unknown>;
  defaultStyles?: StyleMap;
  defaultLayout?: {
    mode: LayoutMode;
    flexDirection?: 'row' | 'column';
    gridColumns?: number;
    gap?: number;
    containerWidth?: 'contained' | 'full';
  };
  acceptsChildren: boolean;
  allowedChildTypes?: string[];
  fields: InspectorFieldDef[];
  supportsTypography?: boolean;
  supportsBackgroundMedia?: boolean;
}

export const ALLOWED_STYLE_KEYS = new Set<string>([
  'color',
  'backgroundColor',
  'backgroundGradient',
  'fontFamily',
  'fontSize',
  'fontWeight',
  'lineHeight',
  'letterSpacing',
  'textAlign',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'marginTop',
  'marginRight',
  'marginBottom',
  'marginLeft',
  'borderWidth',
  'borderStyle',
  'borderColor',
  'borderRadius',
  'boxShadow',
  'opacity',
  'objectFit',
  'objectPosition',
  'minHeight',
  'maxWidth',
]);

export const COMPONENT_DEFINITIONS: Record<string, ComponentDefinition> = {
  PageRoot: {
    type: 'PageRoot',
    displayName: 'Page Root',
    category: 'structure',
    description: 'Root container of the page.',
    defaultProps: { title: 'Page' },
    acceptsChildren: true,
    fields: [{ key: 'title', label: 'Page Title', type: 'text' }],
  },
  Header: {
    type: 'Header',
    displayName: 'Navigation Header',
    category: 'business',
    description: 'Top navigation bar with brand name and links.',
    defaultProps: {
      brandName: 'Atelier Brand',
      ctaLabel: 'Book Now',
      ctaHref: '#contact',
      links: [
        { label: 'Home', href: '/' },
        { label: 'Services', href: '#services' },
        { label: 'About', href: '#about' },
        { label: 'Contact', href: '#contact' },
      ],
    },
    defaultStyles: {
      backgroundColor: '#ffffff',
      color: '#09090b',
      paddingTop: 16,
      paddingBottom: 16,
      paddingLeft: 24,
      paddingRight: 24,
    },
    acceptsChildren: false,
    supportsTypography: true,
    fields: [
      { key: 'brandName', label: 'Brand Name', type: 'text' },
      { key: 'ctaLabel', label: 'CTA Button Label', type: 'text' },
      { key: 'ctaHref', label: 'CTA Link Target', type: 'url' },
    ],
  },
  Hero: {
    type: 'Hero',
    displayName: 'Hero Section',
    category: 'business',
    description: 'Full-width hero banner supporting image or video background.',
    defaultProps: {
      eyebrow: 'Welcome',
      headline: 'Crafted experiences for modern customers',
      subheadline:
        'Introduce your business with clarity, strong visual hierarchy, and a direct call to action.',
      primaryCtaLabel: 'Get Started',
      primaryCtaHref: '#contact',
      secondaryCtaLabel: 'Learn More',
      secondaryCtaHref: '#services',
      backgroundMediaType: 'image',
      backgroundImageUrl:
        'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80',
      backgroundVideoUrl: '',
      backgroundPosterUrl: '',
      backgroundFit: 'cover',
      backgroundPosition: 'center',
      overlayColor: '#09090b',
      overlayOpacity: 0.45,
      textAlign: 'left',
    },
    defaultStyles: {
      color: '#ffffff',
      backgroundColor: '#18181b',
      paddingTop: 96,
      paddingBottom: 96,
      paddingLeft: 32,
      paddingRight: 32,
      minHeight: 540,
    },
    defaultLayout: {
      mode: 'flex',
      flexDirection: 'column',
      containerWidth: 'contained',
      gap: 20,
    },
    acceptsChildren: true,
    supportsTypography: true,
    supportsBackgroundMedia: true,
    fields: [
      { key: 'eyebrow', label: 'Eyebrow Label', type: 'text' },
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'subheadline', label: 'Subheadline', type: 'textarea' },
      { key: 'primaryCtaLabel', label: 'Primary Button Label', type: 'text' },
      { key: 'primaryCtaHref', label: 'Primary Button Link', type: 'url' },
      { key: 'secondaryCtaLabel', label: 'Secondary Button Label', type: 'text' },
      { key: 'secondaryCtaHref', label: 'Secondary Button Link', type: 'url' },
      {
        key: 'backgroundMediaType',
        label: 'Background Media Type',
        type: 'select',
        options: [
          { label: 'Color Only', value: 'none' },
          { label: 'Image', value: 'image' },
          { label: 'Video', value: 'video' },
        ],
      },
      {
        key: 'backgroundImageUrl',
        label: 'Background Image',
        type: 'media',
        mediaKind: 'image',
        showWhen: { field: 'backgroundMediaType', equals: 'image' },
      },
      {
        key: 'backgroundVideoUrl',
        label: 'Background Video',
        type: 'media',
        mediaKind: 'video',
        showWhen: { field: 'backgroundMediaType', equals: 'video' },
      },
      {
        key: 'backgroundPosterUrl',
        label: 'Video Fallback Poster Image',
        type: 'media',
        mediaKind: 'image',
        showWhen: { field: 'backgroundMediaType', equals: 'video' },
      },
      {
        key: 'backgroundFit',
        label: 'Media Fit',
        type: 'select',
        options: [
          { label: 'Cover', value: 'cover' },
          { label: 'Contain', value: 'contain' },
        ],
      },
      {
        key: 'backgroundPosition',
        label: 'Focal Position',
        type: 'select',
        options: [
          { label: 'Center', value: 'center' },
          { label: 'Top', value: 'top' },
          { label: 'Bottom', value: 'bottom' },
        ],
      },
      { key: 'overlayColor', label: 'Overlay Color', type: 'color' },
      { key: 'overlayOpacity', label: 'Overlay Opacity (0-1)', type: 'number' },
    ],
  },
  Section: {
    type: 'Section',
    displayName: 'Section',
    category: 'structure',
    description: 'Top-level layout band for grouping content.',
    defaultProps: { label: 'Content Section' },
    defaultStyles: {
      backgroundColor: '#ffffff',
      paddingTop: 64,
      paddingBottom: 64,
      paddingLeft: 24,
      paddingRight: 24,
    },
    defaultLayout: {
      mode: 'flex',
      flexDirection: 'column',
      containerWidth: 'contained',
      gap: 24,
    },
    acceptsChildren: true,
    supportsBackgroundMedia: true,
    fields: [{ key: 'label', label: 'Section Label', type: 'text' }],
  },
  Container: {
    type: 'Container',
    displayName: 'Container',
    category: 'structure',
    description: 'Flexible box for arranging child components.',
    defaultProps: {},
    defaultStyles: {
      paddingTop: 16,
      paddingBottom: 16,
      paddingLeft: 16,
      paddingRight: 16,
    },
    defaultLayout: {
      mode: 'flex',
      flexDirection: 'column',
      gap: 16,
    },
    acceptsChildren: true,
    fields: [],
  },
  Columns: {
    type: 'Columns',
    displayName: 'Columns',
    category: 'structure',
    description: 'Multi-column responsive layout.',
    defaultProps: { columns: 2 },
    defaultLayout: {
      mode: 'grid',
      gridColumns: 2,
      gap: 24,
    },
    acceptsChildren: true,
    fields: [
      {
        key: 'columns',
        label: 'Column Count',
        type: 'select',
        options: [
          { label: '2 Columns', value: '2' },
          { label: '3 Columns', value: '3' },
          { label: '4 Columns', value: '4' },
        ],
      },
    ],
  },
  Grid: {
    type: 'Grid',
    displayName: 'Grid',
    category: 'structure',
    description: 'CSS Grid layout container.',
    defaultProps: { columns: 3 },
    defaultLayout: {
      mode: 'grid',
      gridColumns: 3,
      gap: 24,
    },
    acceptsChildren: true,
    fields: [{ key: 'columns', label: 'Grid Columns', type: 'number' }],
  },
  Spacer: {
    type: 'Spacer',
    displayName: 'Spacer',
    category: 'structure',
    description: 'Vertical breathing room between elements.',
    defaultProps: { height: 32 },
    acceptsChildren: false,
    fields: [{ key: 'height', label: 'Height (px)', type: 'number' }],
  },
  Divider: {
    type: 'Divider',
    displayName: 'Divider',
    category: 'structure',
    description: 'Subtle horizontal separator line.',
    defaultProps: { color: '#e4e4e7', thickness: 1 },
    acceptsChildren: false,
    fields: [
      { key: 'color', label: 'Line Color', type: 'color' },
      { key: 'thickness', label: 'Thickness (px)', type: 'number' },
    ],
  },
  Heading: {
    type: 'Heading',
    displayName: 'Heading',
    category: 'content',
    description: 'Semantic section or display heading.',
    defaultProps: {
      text: 'Section Heading',
      level: 'h2',
    },
    defaultStyles: {
      color: '#09090b',
      fontSize: 36,
      fontWeight: 600,
      lineHeight: 1.2,
      textAlign: 'left',
    },
    acceptsChildren: false,
    supportsTypography: true,
    fields: [
      { key: 'text', label: 'Heading Text', type: 'text' },
      {
        key: 'level',
        label: 'Heading Level',
        type: 'select',
        options: [
          { label: 'H1', value: 'h1' },
          { label: 'H2', value: 'h2' },
          { label: 'H3', value: 'h3' },
          { label: 'H4', value: 'h4' },
        ],
      },
    ],
  },
  Paragraph: {
    type: 'Paragraph',
    displayName: 'Paragraph',
    category: 'content',
    description: 'Body copy block.',
    defaultProps: {
      text: 'Write clear, concise copy describing your offering and why customers choose you.',
    },
    defaultStyles: {
      color: '#52525b',
      fontSize: 16,
      fontWeight: 400,
      lineHeight: 1.6,
      textAlign: 'left',
    },
    acceptsChildren: false,
    supportsTypography: true,
    fields: [{ key: 'text', label: 'Paragraph Text', type: 'textarea' }],
  },
  RichText: {
    type: 'RichText',
    displayName: 'Rich Text',
    category: 'content',
    description: 'Safe formatted text block.',
    defaultProps: {
      blocks: [
        {
          type: 'paragraph',
          text: 'Structured rich text content with safe formatting.',
        },
      ],
    },
    defaultStyles: {
      color: '#3f3f46',
      fontSize: 16,
      lineHeight: 1.65,
    },
    acceptsChildren: false,
    supportsTypography: true,
    fields: [],
  },
  Image: {
    type: 'Image',
    displayName: 'Image',
    category: 'content',
    description: 'Responsive image with alt text and fit controls.',
    defaultProps: {
      src: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
      alt: 'Business showcase image',
      aspectRatio: '16/9',
    },
    defaultStyles: {
      borderRadius: 12,
      objectFit: 'cover',
      objectPosition: 'center',
    },
    acceptsChildren: false,
    fields: [
      { key: 'src', label: 'Image Source', type: 'media', mediaKind: 'image' },
      { key: 'alt', label: 'Alt Text', type: 'text' },
      {
        key: 'aspectRatio',
        label: 'Aspect Ratio',
        type: 'select',
        options: [
          { label: '16:9', value: '16/9' },
          { label: '4:3', value: '4/3' },
          { label: '1:1', value: '1/1' },
          { label: 'Auto', value: 'auto' },
        ],
      },
    ],
  },
  Video: {
    type: 'Video',
    displayName: 'Video',
    category: 'content',
    description: 'Hosted or uploaded video player with poster fallback.',
    defaultProps: {
      src: '',
      posterUrl: '',
      autoplay: false,
      loop: true,
      muted: true,
      controls: true,
    },
    defaultStyles: {
      borderRadius: 12,
    },
    acceptsChildren: false,
    fields: [
      { key: 'src', label: 'Video Source', type: 'media', mediaKind: 'video' },
      {
        key: 'posterUrl',
        label: 'Poster Image',
        type: 'media',
        mediaKind: 'image',
      },
      { key: 'muted', label: 'Muted', type: 'boolean' },
      { key: 'loop', label: 'Loop', type: 'boolean' },
      { key: 'autoplay', label: 'Autoplay', type: 'boolean' },
      { key: 'controls', label: 'Show Controls', type: 'boolean' },
    ],
  },
  Button: {
    type: 'Button',
    displayName: 'Button',
    category: 'actions',
    description: 'Interactive call-to-action button.',
    defaultProps: {
      label: 'Get Started',
      actionType: 'url',
      href: '#contact',
      variant: 'solid',
      size: 'md',
      fullWidth: false,
      align: 'left',
      iconPosition: 'none',
    },
    defaultStyles: {
      backgroundColor: '#18181b',
      color: '#ffffff',
      fontSize: 15,
      fontWeight: 500,
      borderRadius: 8,
      paddingTop: 12,
      paddingBottom: 12,
      paddingLeft: 20,
      paddingRight: 20,
    },
    acceptsChildren: false,
    supportsTypography: true,
    fields: [
      { key: 'label', label: 'Button Label', type: 'text' },
      {
        key: 'actionType',
        label: 'Action Type',
        type: 'select',
        options: [
          { label: 'External / Anchor URL', value: 'url' },
          { label: 'Internal Page', value: 'page' },
        ],
      },
      { key: 'href', label: 'Link Target', type: 'url' },
      {
        key: 'variant',
        label: 'Variant',
        type: 'select',
        options: [
          { label: 'Solid', value: 'solid' },
          { label: 'Outline', value: 'outline' },
          { label: 'Ghost', value: 'ghost' },
        ],
      },
      {
        key: 'align',
        label: 'Alignment',
        type: 'select',
        options: [
          { label: 'Left', value: 'left' },
          { label: 'Center', value: 'center' },
          { label: 'Right', value: 'right' },
        ],
      },
      { key: 'fullWidth', label: 'Full Width', type: 'boolean' },
    ],
  },
  FeatureGrid: {
    type: 'FeatureGrid',
    displayName: 'Feature Grid',
    category: 'business',
    description: 'Grid of key value propositions or services.',
    defaultProps: {
      eyebrow: 'What We Offer',
      title: 'Designed for clarity and trust',
      subtitle: 'Highlight your core capabilities with scannable cards.',
      columns: 3,
      items: [
        {
          title: 'Fast Turnaround',
          description: 'Reliable scheduling and attentive service every visit.',
        },
        {
          title: 'Transparent Pricing',
          description: 'Clear packages with zero surprise fees.',
        },
        {
          title: 'Trusted Team',
          description: 'Experienced specialists focused on lasting results.',
        },
      ],
    },
    defaultStyles: {
      backgroundColor: '#fafafa',
      color: '#09090b',
      paddingTop: 72,
      paddingBottom: 72,
      paddingLeft: 24,
      paddingRight: 24,
    },
    acceptsChildren: false,
    supportsTypography: true,
    fields: [
      { key: 'eyebrow', label: 'Eyebrow', type: 'text' },
      { key: 'title', label: 'Section Title', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea' },
      {
        key: 'columns',
        label: 'Columns',
        type: 'select',
        options: [
          { label: '2 Columns', value: '2' },
          { label: '3 Columns', value: '3' },
        ],
      },
    ],
  },
  ServiceCard: {
    type: 'ServiceCard',
    displayName: 'Service Card',
    category: 'business',
    description: 'Individual service or highlight card.',
    defaultProps: {
      title: 'Signature Service',
      description: 'Tailored care and attention to detail.',
      price: '$95',
      ctaLabel: 'Learn more',
      ctaHref: '#contact',
    },
    defaultStyles: {
      backgroundColor: '#ffffff',
      color: '#09090b',
      borderWidth: 1,
      borderColor: '#e4e4e7',
      borderRadius: 16,
      paddingTop: 24,
      paddingBottom: 24,
      paddingLeft: 24,
      paddingRight: 24,
    },
    acceptsChildren: false,
    supportsTypography: true,
    fields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'price', label: 'Price / Tag', type: 'text' },
      { key: 'ctaLabel', label: 'Link Label', type: 'text' },
      { key: 'ctaHref', label: 'Link Target', type: 'url' },
    ],
  },
  TestimonialSlider: {
    type: 'TestimonialSlider',
    displayName: 'Testimonials',
    category: 'business',
    description: 'Customer quotes and social proof section.',
    defaultProps: {
      title: 'What our clients say',
      items: [
        {
          quote:
            'Thoughtful execution from start to finish. Our clients noticed the difference immediately.',
          author: 'Elena Vance',
          role: 'Founder, Studio Vance',
        },
        {
          quote:
            'Clear communication, reliable delivery, and real attention to detail.',
          author: 'Marcus Chen',
          role: 'Managing Partner',
        },
      ],
    },
    defaultStyles: {
      backgroundColor: '#ffffff',
      color: '#09090b',
      paddingTop: 72,
      paddingBottom: 72,
      paddingLeft: 24,
      paddingRight: 24,
    },
    acceptsChildren: false,
    supportsTypography: true,
    fields: [{ key: 'title', label: 'Section Title', type: 'text' }],
  },
  Gallery: {
    type: 'Gallery',
    displayName: 'Gallery',
    category: 'business',
    description: 'Curated photo showcase grid.',
    defaultProps: {
      title: 'Recent Work',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80',
          alt: 'Interior showcase',
        },
        {
          url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
          alt: 'Atmosphere detail',
        },
        {
          url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80',
          alt: 'Craftsmanship',
        },
      ],
    },
    defaultStyles: {
      backgroundColor: '#ffffff',
      paddingTop: 64,
      paddingBottom: 64,
      paddingLeft: 24,
      paddingRight: 24,
    },
    acceptsChildren: false,
    fields: [{ key: 'title', label: 'Gallery Title', type: 'text' }],
  },
  PricingTable: {
    type: 'PricingTable',
    displayName: 'Pricing / Packages',
    category: 'business',
    description: 'Structured pricing tiers or service packages.',
    defaultProps: {
      title: 'Simple, transparent packages',
      plans: [
        {
          name: 'Essential',
          price: '$79',
          period: 'per session',
          features: ['Initial consultation', 'Core service delivery', 'Follow-up summary'],
          ctaLabel: 'Choose Essential',
        },
        {
          name: 'Signature',
          price: '$149',
          period: 'per session',
          highlighted: true,
          features: ['Extended session', 'Priority scheduling', 'Custom recommendations'],
          ctaLabel: 'Choose Signature',
        },
      ],
    },
    defaultStyles: {
      backgroundColor: '#fafafa',
      paddingTop: 72,
      paddingBottom: 72,
      paddingLeft: 24,
      paddingRight: 24,
    },
    acceptsChildren: false,
    supportsTypography: true,
    fields: [{ key: 'title', label: 'Section Title', type: 'text' }],
  },
  FAQAccordion: {
    type: 'FAQAccordion',
    displayName: 'FAQ Accordion',
    category: 'business',
    description: 'Expandable frequently asked questions.',
    defaultProps: {
      title: 'Frequently asked questions',
      items: [
        {
          question: 'How do I book an appointment or consultation?',
          answer: 'Use the contact button on this page or call during business hours.',
        },
        {
          question: 'What is your cancellation policy?',
          answer: 'We kindly ask for at least 24 hours notice for any rescheduling.',
        },
      ],
    },
    defaultStyles: {
      backgroundColor: '#ffffff',
      paddingTop: 64,
      paddingBottom: 64,
      paddingLeft: 24,
      paddingRight: 24,
    },
    acceptsChildren: false,
    supportsTypography: true,
    fields: [{ key: 'title', label: 'Section Title', type: 'text' }],
  },
  CTASection: {
    type: 'CTASection',
    displayName: 'Call to Action',
    category: 'business',
    description: 'High-contrast conversion banner.',
    defaultProps: {
      headline: 'Ready to get started?',
      description: 'Reach out today to schedule your visit or request a quote.',
      buttonLabel: 'Contact Us',
      buttonHref: '#contact',
    },
    defaultStyles: {
      backgroundColor: '#18181b',
      color: '#ffffff',
      paddingTop: 72,
      paddingBottom: 72,
      paddingLeft: 24,
      paddingRight: 24,
      textAlign: 'center',
    },
    acceptsChildren: false,
    supportsTypography: true,
    fields: [
      { key: 'headline', label: 'Headline', type: 'text' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'buttonLabel', label: 'Button Label', type: 'text' },
      { key: 'buttonHref', label: 'Button Link', type: 'url' },
    ],
  },
  ContactSection: {
    type: 'ContactSection',
    displayName: 'Contact Section',
    category: 'business',
    description: 'Address, hours, phone, email, and inquiry details.',
    defaultProps: {
      title: 'Visit or get in touch',
      subtitle: 'We respond to all inquiries within one business day.',
      email: 'hello@business.com',
      phone: '(555) 234-5678',
      address: '420 Market Street, Suite 200',
      hours: 'Mon - Fri: 9:00 AM - 6:00 PM',
    },
    defaultStyles: {
      backgroundColor: '#fafafa',
      color: '#09090b',
      paddingTop: 72,
      paddingBottom: 72,
      paddingLeft: 24,
      paddingRight: 24,
    },
    acceptsChildren: false,
    supportsTypography: true,
    fields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'textarea' },
      { key: 'email', label: 'Email', type: 'text' },
      { key: 'phone', label: 'Phone', type: 'text' },
      { key: 'address', label: 'Address', type: 'text' },
      { key: 'hours', label: 'Hours', type: 'text' },
    ],
  },
  Footer: {
    type: 'Footer',
    displayName: 'Footer',
    category: 'business',
    description: 'Site footer with business name, links, and copyright.',
    defaultProps: {
      brandName: 'Atelier Brand',
      tagline: 'Thoughtfully designed local business experience.',
      copyright: 'All rights reserved.',
    },
    defaultStyles: {
      backgroundColor: '#09090b',
      color: '#a1a1aa',
      paddingTop: 48,
      paddingBottom: 48,
      paddingLeft: 24,
      paddingRight: 24,
    },
    acceptsChildren: false,
    supportsTypography: true,
    fields: [
      { key: 'brandName', label: 'Brand Name', type: 'text' },
      { key: 'tagline', label: 'Tagline', type: 'text' },
      { key: 'copyright', label: 'Copyright Note', type: 'text' },
    ],
  },
};

export function getComponentDefinition(type: string): ComponentDefinition | undefined {
  return COMPONENT_DEFINITIONS[type];
}

export function listInsertableComponents(): ComponentDefinition[] {
  return Object.values(COMPONENT_DEFINITIONS).filter(
    (def) => def.type !== 'PageRoot',
  );
}
