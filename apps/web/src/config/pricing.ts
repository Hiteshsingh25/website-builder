export interface PricingPlan {
  id: 'starter' | 'pro';
  name: string;
  price: string;
  period: string;
  summary: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface PricingComparisonRow {
  feature: string;
  starter: string | boolean;
  pro: string | boolean;
  proBadge?: string;
}

export const PRICING_PLANS: Record<'starter' | 'pro', PricingPlan> = {
  starter: {
    id: 'starter',
    name: 'Starter',
    price: '$0',
    period: 'forever',
    summary: 'Everything needed to design, test, and publish your small business site.',
    ctaLabel: 'Start free',
    ctaHref: '/register',
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    price: '$19',
    period: 'per month',
    summary: 'Custom domain hosting and expanded storage for growing businesses.',
    ctaLabel: 'Create account',
    ctaHref: '/register',
  },
};

export const PRICING_COMPARISON_ROWS: PricingComparisonRow[] = [
  {
    feature: 'All 18 category starter templates',
    starter: true,
    pro: true,
  },
  {
    feature: 'Visual canvas & element inspector',
    starter: true,
    pro: true,
  },
  {
    feature: 'Desktop, tablet & mobile overrides',
    starter: true,
    pro: true,
  },
  {
    feature: 'Publish snapshots with instant rollback',
    starter: true,
    pro: true,
  },
  {
    feature: 'Published site on platform slug',
    starter: true,
    pro: true,
  },
  {
    feature: 'Custom domains & SSL',
    starter: false,
    pro: true,
    proBadge: 'Coming soon',
  },
  {
    feature: 'Extended media storage',
    starter: 'Standard',
    pro: 'Extended',
  },
  {
    feature: 'Priority support',
    starter: false,
    pro: true,
  },
];
