import dynamic from 'next/dynamic';
import {
  SEED_TEMPLATES,
  TEMPLATE_CATEGORIES,
} from '@website-builder/template-data';
import { FaqSection } from '@/components/landing/FaqSection';
import { FeaturesSection } from '@/components/landing/FeaturesSection';
import { FinalCtaSection } from '@/components/landing/FinalCtaSection';
import { HeroSection } from '@/components/landing/HeroSection';
import { LandingFooter } from '@/components/landing/LandingFooter';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { PricingSection } from '@/components/landing/PricingSection';
import { SmoothScrollProvider } from '@/components/landing/SmoothScrollProvider';
import {
  TemplatesSection,
  type TemplatePreviewItem,
} from '@/components/landing/TemplatesSection';

const LiveDemoSection = dynamic(
  () =>
    import('@/components/landing/LiveDemoSection').then(
      (mod) => mod.LiveDemoSection,
    ),
  {
    loading: () => (
      <section
        id="demo"
        className="landing-section border-b"
        style={{
          backgroundColor: 'var(--paper)',
          borderColor: 'var(--line-light)',
          minHeight: 620,
        }}
      />
    ),
  },
);

const BeforeAfterSlider = dynamic(
  () =>
    import('@/components/landing/BeforeAfterSlider').then(
      (mod) => mod.BeforeAfterSlider,
    ),
  {
    loading: () => (
      <section
        className="landing-section border-b"
        style={{
          backgroundColor: 'var(--forest)',
          borderColor: 'var(--line-dark)',
          minHeight: 720,
        }}
      />
    ),
  },
);

const TEMPLATE_PREVIEWS: TemplatePreviewItem[] = SEED_TEMPLATES.map(
  (template) => ({
    name: template.name,
    slug: template.slug,
    category: template.category,
    description: template.description,
    imageSrc: `/images/templates/${template.slug}.webp`,
  }),
);

export default function HomePage() {
  return (
    <SmoothScrollProvider>
      <div className="landing-shell min-h-screen">
        <LandingNavbar />
        <main>
          <HeroSection />
          <LiveDemoSection />
          <BeforeAfterSlider />
          <FeaturesSection />
          <TemplatesSection
            categories={TEMPLATE_CATEGORIES}
            templates={TEMPLATE_PREVIEWS}
          />
          <PricingSection />
          <FaqSection />
          <FinalCtaSection />
        </main>
        <LandingFooter />
      </div>
    </SmoothScrollProvider>
  );
}
