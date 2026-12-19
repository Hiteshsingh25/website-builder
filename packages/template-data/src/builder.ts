import {
  SCHEMA_VERSION,
  type EditorDocument,
  type EditorNode,
  type WebsiteThemeConfig,
} from '@website-builder/editor-schema';

export const TEMPLATE_CATEGORIES = [
  'Restaurant & Cafe',
  'Beauty & Salon',
  'Real Estate',
  'Healthcare & Clinic',
  'Agency & Consulting',
  'Fitness & Wellness',
  'Portfolio & Creator',
  'Local Services',
  'General Business',
] as const;

export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[number];

export interface SeedTemplatePage {
  name: string;
  slug: string;
  isHomePage: boolean;
  document: EditorDocument;
}

export interface SeedTemplate {
  name: string;
  slug: string;
  category: TemplateCategory;
  description: string;
  tags: string[];
  isFeatured: boolean;
  isPublished: boolean;
  version: number;
  previewImageUrl: string;
  websiteDefaults: {
    theme: WebsiteThemeConfig;
  };
  pages: SeedTemplatePage[];
}

export interface TemplateBlueprintInput {
  name: string;
  slug: string;
  category: TemplateCategory;
  description: string;
  tags: string[];
  isFeatured?: boolean;
  previewImageUrl: string;
  theme: WebsiteThemeConfig;
  brandName: string;
  eyebrow: string;
  headline: string;
  subheadline: string;
  primaryCta: string;
  secondaryCta: string;
  heroImageUrl: string;
  featuresTitle: string;
  features: Array<{ title: string; description: string }>;
  galleryImages: Array<{ url: string; alt: string }>;
  pricingTitle: string;
  plans: Array<{
    name: string;
    price: string;
    period: string;
    highlighted?: boolean;
    features: string[];
    ctaLabel: string;
  }>;
  testimonialQuote: string;
  testimonialAuthor: string;
  testimonialRole: string;
  faqItems: Array<{ question: string; answer: string }>;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  contactHours: string;
  aboutHeadline: string;
  aboutParagraph: string;
  secondPageName: string;
  secondPageSlug: string;
}

function makeNode(
  id: string,
  type: string,
  props: Record<string, unknown>,
  styles?: EditorNode['styles'],
  children?: EditorNode[],
): EditorNode {
  return {
    id,
    type,
    props,
    ...(styles ? { styles } : {}),
    ...(children ? { children } : {}),
  };
}

export function buildSeedTemplate(input: TemplateBlueprintInput): SeedTemplate {
  const { theme, slug } = input;
  const headerNode = makeNode(
    `${slug}_header`,
    'Header',
    {
      brandName: input.brandName,
      ctaLabel: input.primaryCta,
      ctaHref: '#contact',
      links: [
        { label: 'Home', href: '/' },
        { label: input.secondPageName, href: `/${input.secondPageSlug}` },
        { label: 'About', href: '/about' },
        { label: 'Contact', href: '/contact' },
      ],
    },
    {
      base: {
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
        paddingTop: 18,
        paddingBottom: 18,
        paddingLeft: 24,
        paddingRight: 24,
      },
    },
  );

  const footerNode = makeNode(
    `${slug}_footer`,
    'Footer',
    {
      brandName: input.brandName,
      tagline: input.description,
      copyright: `© ${new Date().getFullYear()} ${input.brandName}. All rights reserved.`,
    },
    {
      base: {
        backgroundColor: theme.colors.primary,
        color: '#e4e4e7',
        paddingTop: 56,
        paddingBottom: 56,
        paddingLeft: 24,
        paddingRight: 24,
      },
    },
  );

  const homeDoc: EditorDocument = {
    schemaVersion: SCHEMA_VERSION,
    pageSettings: {
      backgroundColor: theme.colors.background,
      contentWidth: theme.contentWidth ?? 1200,
    },
    root: {
      id: `${slug}_home_root`,
      type: 'PageRoot',
      props: { title: `${input.brandName} — Home` },
      children: [
        headerNode,
        makeNode(
          `${slug}_hero`,
          'Hero',
          {
            eyebrow: input.eyebrow,
            headline: input.headline,
            subheadline: input.subheadline,
            primaryCtaLabel: input.primaryCta,
            primaryCtaHref: '#contact',
            secondaryCtaLabel: input.secondaryCta,
            secondaryCtaHref: '#features',
            backgroundMediaType: 'image',
            backgroundImageUrl: input.heroImageUrl,
            backgroundVideoUrl: '',
            backgroundPosterUrl: '',
            backgroundFit: 'cover',
            backgroundPosition: 'center',
            overlayColor: '#09090b',
            overlayOpacity: 0.48,
            textAlign: 'left',
          },
          {
            base: {
              backgroundColor: theme.colors.primary,
              color: '#ffffff',
              paddingTop: 104,
              paddingBottom: 104,
              paddingLeft: 32,
              paddingRight: 32,
              minHeight: 560,
            },
            mobile: {
              paddingTop: 64,
              paddingBottom: 64,
              paddingLeft: 20,
              paddingRight: 20,
              minHeight: 420,
            },
          },
          [
            makeNode(
              `${slug}_hero_btn`,
              'Button',
              {
                label: input.primaryCta,
                actionType: 'url',
                href: '#contact',
                variant: 'solid',
                align: 'left',
                fullWidth: false,
              },
              {
                base: {
                  backgroundColor: theme.colors.accent,
                  color: '#ffffff',
                  borderRadius: 10,
                  paddingTop: 14,
                  paddingBottom: 14,
                  paddingLeft: 24,
                  paddingRight: 24,
                },
              },
            ),
          ],
        ),
        makeNode(
          `${slug}_features`,
          'FeatureGrid',
          {
            eyebrow: 'Highlights',
            title: input.featuresTitle,
            subtitle: input.description,
            columns: 3,
            items: input.features,
          },
          {
            base: {
              backgroundColor: theme.colors.secondary,
              color: theme.colors.text,
              paddingTop: 72,
              paddingBottom: 72,
              paddingLeft: 24,
              paddingRight: 24,
            },
          },
        ),
        makeNode(
          `${slug}_gallery`,
          'Gallery',
          {
            title: 'Inside Our Space',
            images: input.galleryImages,
          },
          {
            base: {
              backgroundColor: theme.colors.background,
              color: theme.colors.text,
              paddingTop: 64,
              paddingBottom: 64,
              paddingLeft: 24,
              paddingRight: 24,
            },
          },
        ),
        makeNode(
          `${slug}_testimonials`,
          'TestimonialSlider',
          {
            title: 'Client Perspectives',
            items: [
              {
                quote: input.testimonialQuote,
                author: input.testimonialAuthor,
                role: input.testimonialRole,
              },
              {
                quote:
                  'Consistently thoughtful, reliable, and welcoming. Highly recommended to anyone looking for quality.',
                author: 'Jordan Patel',
                role: 'Returning Client',
              },
            ],
          },
          {
            base: {
              backgroundColor: theme.colors.secondary,
              color: theme.colors.text,
              paddingTop: 72,
              paddingBottom: 72,
              paddingLeft: 24,
              paddingRight: 24,
            },
          },
        ),
        makeNode(
          `${slug}_cta`,
          'CTASection',
          {
            headline: `Experience ${input.brandName}`,
            description: input.subheadline,
            buttonLabel: input.primaryCta,
            buttonHref: '#contact',
          },
          {
            base: {
              backgroundColor: theme.colors.primary,
              color: '#ffffff',
              paddingTop: 72,
              paddingBottom: 72,
              paddingLeft: 24,
              paddingRight: 24,
              textAlign: 'center',
            },
          },
        ),
        makeNode(
          `${slug}_contact`,
          'ContactSection',
          {
            title: 'Visit or Contact Us',
            subtitle: 'We look forward to hearing from you.',
            email: input.contactEmail,
            phone: input.contactPhone,
            address: input.contactAddress,
            hours: input.contactHours,
          },
          {
            base: {
              backgroundColor: theme.colors.background,
              color: theme.colors.text,
              paddingTop: 72,
              paddingBottom: 72,
              paddingLeft: 24,
              paddingRight: 24,
            },
          },
        ),
        footerNode,
      ],
    },
  };

  const secondPageDoc: EditorDocument = {
    schemaVersion: SCHEMA_VERSION,
    pageSettings: {
      backgroundColor: theme.colors.background,
      contentWidth: theme.contentWidth ?? 1200,
    },
    root: {
      id: `${slug}_${input.secondPageSlug}_root`,
      type: 'PageRoot',
      props: { title: `${input.brandName} — ${input.secondPageName}` },
      children: [
        headerNode,
        makeNode(
          `${slug}_sec_intro`,
          'Section',
          { label: input.secondPageName },
          {
            base: {
              backgroundColor: theme.colors.secondary,
              paddingTop: 64,
              paddingBottom: 48,
              paddingLeft: 24,
              paddingRight: 24,
            },
          },
          [
            makeNode(
              `${slug}_sec_h1`,
              'Heading',
              { text: input.secondPageName, level: 'h1' },
              {
                base: {
                  color: theme.colors.text,
                  fontSize: 42,
                  fontWeight: 700,
                },
              },
            ),
            makeNode(
              `${slug}_sec_p`,
              'Paragraph',
              { text: input.description },
              {
                base: {
                  color: '#52525b',
                  fontSize: 18,
                },
              },
            ),
          ],
        ),
        makeNode(
          `${slug}_pricing`,
          'PricingTable',
          {
            title: input.pricingTitle,
            plans: input.plans,
          },
          {
            base: {
              backgroundColor: theme.colors.background,
              color: theme.colors.text,
              paddingTop: 64,
              paddingBottom: 64,
              paddingLeft: 24,
              paddingRight: 24,
            },
          },
        ),
        makeNode(
          `${slug}_faq`,
          'FAQAccordion',
          {
            title: 'Common Questions',
            items: input.faqItems,
          },
          {
            base: {
              backgroundColor: theme.colors.secondary,
              color: theme.colors.text,
              paddingTop: 64,
              paddingBottom: 64,
              paddingLeft: 24,
              paddingRight: 24,
            },
          },
        ),
        footerNode,
      ],
    },
  };

  const aboutDoc: EditorDocument = {
    schemaVersion: SCHEMA_VERSION,
    pageSettings: {
      backgroundColor: theme.colors.background,
      contentWidth: theme.contentWidth ?? 1200,
    },
    root: {
      id: `${slug}_about_root`,
      type: 'PageRoot',
      props: { title: `${input.brandName} — About` },
      children: [
        headerNode,
        makeNode(
          `${slug}_about_section`,
          'Section',
          { label: 'Our Story' },
          {
            base: {
              backgroundColor: theme.colors.background,
              paddingTop: 72,
              paddingBottom: 72,
              paddingLeft: 24,
              paddingRight: 24,
            },
          },
          [
            makeNode(
              `${slug}_about_h1`,
              'Heading',
              { text: input.aboutHeadline, level: 'h1' },
              {
                base: {
                  color: theme.colors.text,
                  fontSize: 40,
                  fontWeight: 600,
                },
              },
            ),
            makeNode(
              `${slug}_about_p`,
              'Paragraph',
              { text: input.aboutParagraph },
              {
                base: {
                  color: '#52525b',
                  fontSize: 17,
                  lineHeight: 1.7,
                },
              },
            ),
            makeNode(
              `${slug}_about_img`,
              'Image',
              {
                src: input.galleryImages[0]?.url ?? input.heroImageUrl,
                alt: input.brandName,
                aspectRatio: '16/9',
              },
              {
                base: {
                  borderRadius: 16,
                  marginTop: 16,
                },
              },
            ),
          ],
        ),
        footerNode,
      ],
    },
  };

  const contactDoc: EditorDocument = {
    schemaVersion: SCHEMA_VERSION,
    pageSettings: {
      backgroundColor: theme.colors.background,
      contentWidth: theme.contentWidth ?? 1200,
    },
    root: {
      id: `${slug}_contact_root`,
      type: 'PageRoot',
      props: { title: `${input.brandName} — Contact` },
      children: [
        headerNode,
        makeNode(
          `${slug}_contact_page_sec`,
          'ContactSection',
          {
            title: `Connect with ${input.brandName}`,
            subtitle: 'Reach out by phone, email, or visit us during open hours.',
            email: input.contactEmail,
            phone: input.contactPhone,
            address: input.contactAddress,
            hours: input.contactHours,
          },
          {
            base: {
              backgroundColor: theme.colors.background,
              color: theme.colors.text,
              paddingTop: 80,
              paddingBottom: 80,
              paddingLeft: 24,
              paddingRight: 24,
            },
          },
        ),
        footerNode,
      ],
    },
  };

  return {
    name: input.name,
    slug: input.slug,
    category: input.category,
    description: input.description,
    tags: input.tags,
    isFeatured: Boolean(input.isFeatured),
    isPublished: true,
    version: 1,
    previewImageUrl: input.previewImageUrl,
    websiteDefaults: { theme },
    pages: [
      {
        name: 'Home',
        slug: 'home',
        isHomePage: true,
        document: homeDoc,
      },
      {
        name: input.secondPageName,
        slug: input.secondPageSlug,
        isHomePage: false,
        document: secondPageDoc,
      },
      {
        name: 'About',
        slug: 'about',
        isHomePage: false,
        document: aboutDoc,
      },
      {
        name: 'Contact',
        slug: 'contact',
        isHomePage: false,
        document: contactDoc,
      },
    ],
  };
}
