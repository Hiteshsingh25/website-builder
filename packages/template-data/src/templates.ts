import { buildSeedTemplate, type SeedTemplate } from './builder';

export const SEED_TEMPLATES: SeedTemplate[] = [
  // 1. Restaurant & Cafe (2 templates)
  buildSeedTemplate({
    name: 'Osteria Verde',
    slug: 'osteria-verde',
    category: 'Restaurant & Cafe',
    description:
      'Editorial dining website with seasonal tasting menu, gallery, and table reservation details.',
    tags: ['dining', 'bistro', 'reservations'],
    isFeatured: true,
    previewImageUrl:
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#1c1917',
        secondary: '#f5f5f4',
        accent: '#b45309',
        background: '#ffffff',
        text: '#1c1917',
      },
      fonts: { heading: 'Georgia', body: 'Inter' },
      contentWidth: 1200,
    },
    brandName: 'Osteria Verde',
    eyebrow: 'Wood-Fired Kitchen & Wine Bar',
    headline: 'Seasonal ingredients, handmade pasta, and warm hospitality.',
    subheadline:
      'Dinner service Tuesday through Sunday with curated regional wines and private dining.',
    primaryCta: 'Reserve a Table',
    secondaryCta: 'Explore Menu',
    heroImageUrl:
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'The Kitchen Philosophy',
    features: [
      {
        title: 'Daily Pasta',
        description: 'Rolled fresh every morning using heritage organic grains.',
      },
      {
        title: 'Wood-Fired Hearth',
        description: 'Local produce and line-caught seafood roasted over oak.',
      },
      {
        title: 'Cellar Pairings',
        description: 'Small-producer natural and classic vintages by the glass.',
      },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
        alt: 'Dining room',
      },
      {
        url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80',
        alt: 'Plated dish',
      },
      {
        url: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80',
        alt: 'Evening bar',
      },
    ],
    pricingTitle: 'Tasting & Dining Options',
    plans: [
      {
        name: 'A La Carte',
        price: '$45',
        period: 'avg per guest',
        features: ['Starters & antipasti', 'Handmade pasta course', 'Seasonal desserts'],
        ctaLabel: 'Book Table',
      },
      {
        name: 'Chef Tasting',
        price: '$88',
        period: '5 courses',
        highlighted: true,
        features: ['5 seasonal courses', 'Optional wine pairing', 'Private table service'],
        ctaLabel: 'Reserve Tasting',
      },
    ],
    testimonialQuote:
      'Every dish felt effortless and deeply memorable. Our favorite neighborhood table.',
    testimonialAuthor: 'Clara Bellini',
    testimonialRole: 'Food & Culture Editor',
    faqItems: [
      {
        question: 'Do you accommodate vegetarian or gluten-free diets?',
        answer: 'Yes, our kitchen prepares dedicated seasonal options upon request.',
      },
      {
        question: 'Can we book for groups larger than six?',
        answer: 'Please call or email us for private dining room availability.',
      },
    ],
    contactEmail: 'reservations@osteriaverde.com',
    contactPhone: '(555) 482-1900',
    contactAddress: '118 Mercer Street, Portland, OR',
    contactHours: 'Tue - Sun: 5:00 PM - 10:30 PM',
    aboutHeadline: 'Rooted in neighborhood hospitality since 2018',
    aboutParagraph:
      'Osteria Verde pairs Pacific Northwest farms with classic regional technique in an intimate dining room.',
    secondPageName: 'Menu',
    secondPageSlug: 'menu',
  }),
  buildSeedTemplate({
    name: 'Kanso Coffee Roasters',
    slug: 'kanso-coffee',
    category: 'Restaurant & Cafe',
    description:
      'Minimal specialty cafe and roastery layout built for daily menus and wholesale inquiries.',
    tags: ['cafe', 'coffee', 'bakery'],
    isFeatured: false,
    previewImageUrl:
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#27272a',
        secondary: '#fafaf9',
        accent: '#0f766e',
        background: '#ffffff',
        text: '#18181b',
      },
      fonts: { heading: 'Inter', body: 'Inter' },
      contentWidth: 1160,
    },
    brandName: 'Kanso Roasters',
    eyebrow: 'Small-Batch Coffee & Pastries',
    headline: 'Single-origin pour overs and laminated pastries baked at dawn.',
    subheadline:
      'Visit our sunlit espresso bar or partner with our roastery for your office or cafe.',
    primaryCta: 'Visit Cafe',
    secondaryCta: 'See Roasts',
    heroImageUrl:
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'Roasted Fresh Weekly',
    features: [
      { title: 'Direct Trade Lots', description: 'Traceable harvests from partner farms.' },
      { title: 'Morning Bakery', description: 'Sourdough croissants and seasonal galettes.' },
      { title: 'Quiet Workspace', description: 'Fast Wi-Fi and sunlit communal seating.' },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
        alt: 'Espresso bar',
      },
      {
        url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80',
        alt: 'Latte art',
      },
      {
        url: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80',
        alt: 'Cafe interior',
      },
    ],
    pricingTitle: 'Coffee Subscriptions',
    plans: [
      {
        name: 'Single Bag',
        price: '$20',
        period: 'bi-weekly',
        features: ['340g whole bean', 'Roaster tasting notes', 'Free local pickup'],
        ctaLabel: 'Start Plan',
      },
      {
        name: 'Home Barista',
        price: '$36',
        period: 'bi-weekly',
        highlighted: true,
        features: ['Two 340g seasonal lots', 'Brew guide recipes', 'Priority access'],
        ctaLabel: 'Start Barista',
      },
    ],
    testimonialQuote: 'The cleanest espresso pull in town and calm morning atmosphere.',
    testimonialAuthor: 'Devon Brooks',
    testimonialRole: 'Architect',
    faqItems: [
      {
        question: 'Do you offer non-dairy milk alternatives?',
        answer: 'We steam barista oat and almond milk with zero upcharge.',
      },
    ],
    contactEmail: 'hello@kansoroasters.com',
    contactPhone: '(555) 310-7744',
    contactAddress: '84 Alder Street, Seattle, WA',
    contactHours: 'Daily: 7:00 AM - 5:00 PM',
    aboutHeadline: 'Precision roasting without pretense',
    aboutParagraph:
      'Every lot at Kanso is roasted in small 12kg batches to highlight sweetness and origin clarity.',
    secondPageName: 'Menu',
    secondPageSlug: 'menu',
  }),

  // 2. Beauty & Salon (2 templates)
  buildSeedTemplate({
    name: 'Lumiere Hair & Skin',
    slug: 'lumiere-salon',
    category: 'Beauty & Salon',
    description:
      'Refined salon and botanical skincare studio template with service menu and booking CTAs.',
    tags: ['salon', 'skincare', 'spa'],
    isFeatured: true,
    previewImageUrl:
      'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#292524',
        secondary: '#faf5f0',
        accent: '#9a3412',
        background: '#ffffff',
        text: '#1c1917',
      },
      fonts: { heading: 'Georgia', body: 'Inter' },
      contentWidth: 1200,
    },
    brandName: 'Lumiere Studio',
    eyebrow: 'Hair · Botanical Facial · Brow Artistry',
    headline: 'Unhurried beauty rituals tailored to your natural texture.',
    subheadline:
      'A calm studio space offering precision cuts, lived-in color, and restorative skin treatments.',
    primaryCta: 'Book Appointment',
    secondaryCta: 'View Services',
    heroImageUrl:
      'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'Signature Treatments',
    features: [
      { title: 'Precision Cut & Style', description: 'Customized shaping for effortless daily wear.' },
      { title: 'Dimensional Color', description: 'Low-maintenance glossing and balayage.' },
      { title: 'Botanical Facials', description: 'Barrier-repairing treatments with clean actives.' },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80',
        alt: 'Salon styling',
      },
      {
        url: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80',
        alt: 'Facial ritual',
      },
      {
        url: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=900&q=80',
        alt: 'Studio chairs',
      },
    ],
    pricingTitle: 'Service Menu',
    plans: [
      {
        name: 'Signature Cut',
        price: '$95',
        period: '60 minutes',
        features: ['Consultation & scalp massage', 'Precision dry/wet cut', 'Blowout finish'],
        ctaLabel: 'Book Cut',
      },
      {
        name: 'Sculpt & Glow Facial',
        price: '$155',
        period: '75 minutes',
        highlighted: true,
        features: ['Lymphatic massage', 'Botanical peel', 'LED recovery light'],
        ctaLabel: 'Book Facial',
      },
    ],
    testimonialQuote: 'The calmest studio in the city. My hair grows out seamlessly every time.',
    testimonialAuthor: 'Sienna Ross',
    testimonialRole: 'Creative Director',
    faqItems: [
      {
        question: 'How early should I arrive before my appointment?',
        answer: 'Arrive 10 minutes early to enjoy herbal tea and settle in.',
      },
    ],
    contactEmail: 'bookings@lumierestudio.com',
    contactPhone: '(555) 729-4410',
    contactAddress: '310 Valencia Street, San Francisco, CA',
    contactHours: 'Wed - Sun: 10:00 AM - 7:00 PM',
    aboutHeadline: 'A slower, cleaner approach to personal care',
    aboutParagraph:
      'Lumiere brings together veteran stylists and estheticians committed to low-tox formulas.',
    secondPageName: 'Services',
    secondPageSlug: 'services',
  }),
  buildSeedTemplate({
    name: 'Vela Spa & Aesthetics',
    slug: 'vela-spa',
    category: 'Beauty & Salon',
    description:
      'Serene day spa template showcasing massage therapy, packages, and gift memberships.',
    tags: ['spa', 'massage', 'wellness'],
    isFeatured: false,
    previewImageUrl:
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#134e4a',
        secondary: '#f0fdfa',
        accent: '#0d9488',
        background: '#ffffff',
        text: '#0f172a',
      },
      fonts: { heading: 'Georgia', body: 'Inter' },
      contentWidth: 1180,
    },
    brandName: 'Vela Spa',
    eyebrow: 'Restorative Spa Sanctuary',
    headline: 'Deep stillness, therapeutic touch, and luminous skin.',
    subheadline:
      'Private treatment suites designed for restorative massage, hydrotherapy, and skin renewal.',
    primaryCta: 'Schedule Visit',
    secondaryCta: 'Explore Packages',
    heroImageUrl:
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'Spa Experiences',
    features: [
      { title: 'Deep Tissue & Swedish', description: 'Customized pressure and aromatherapy.' },
      { title: 'Infrared Sauna', description: 'Private cedar suite recovery sessions.' },
      { title: 'Monthly Rituals', description: 'Member rates on regular self-care.' },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=900&q=80',
        alt: 'Massage suite',
      },
      {
        url: 'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=900&q=80',
        alt: 'Relaxation lounge',
      },
      {
        url: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=900&q=80',
        alt: 'Botanical oils',
      },
    ],
    pricingTitle: 'Spa Packages',
    plans: [
      {
        name: 'Reset Hour',
        price: '$130',
        period: '60 minutes',
        features: ['Full-body massage', 'Warm herbal compress', 'Tea lounge access'],
        ctaLabel: 'Select Reset',
      },
      {
        name: 'Half-Day Sanctuary',
        price: '$290',
        period: '3 hours',
        highlighted: true,
        features: ['90m massage + facial', 'Infrared sauna suite', 'Light organic lunch'],
        ctaLabel: 'Select Sanctuary',
      },
    ],
    testimonialQuote: 'Stepping into Vela immediately lowers your shoulders. Truly restorative.',
    testimonialAuthor: 'Hannah Kim',
    testimonialRole: 'Product Lead',
    faqItems: [
      {
        question: 'Are couples suites available?',
        answer: 'Yes, two private suites can be reserved for tandem treatments.',
      },
    ],
    contactEmail: 'concierge@velaspa.com',
    contactPhone: '(555) 890-3321',
    contactAddress: '502 Harbor View, San Diego, CA',
    contactHours: 'Daily: 9:00 AM - 8:00 PM',
    aboutHeadline: 'Sanctuary in the heart of the city',
    aboutParagraph:
      'Vela blends evidence-backed bodywork with serene architectural design.',
    secondPageName: 'Treatments',
    secondPageSlug: 'treatments',
  }),

  // 3. Real Estate (2 templates)
  buildSeedTemplate({
    name: 'Meridian Properties',
    slug: 'meridian-properties',
    category: 'Real Estate',
    description:
      'Architectural residential real estate brokerage template with featured listings and advisory.',
    tags: ['real estate', 'brokerage', 'luxury'],
    isFeatured: true,
    previewImageUrl:
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#0f172a',
        secondary: '#f8fafc',
        accent: '#1d4ed8',
        background: '#ffffff',
        text: '#0f172a',
      },
      fonts: { heading: 'Georgia', body: 'Inter' },
      contentWidth: 1240,
    },
    brandName: 'Meridian Realty',
    eyebrow: 'Residential & Architectural Advisory',
    headline: 'Thoughtful representation for distinctive homes.',
    subheadline:
      'Guiding buyers and sellers across premier neighborhoods with local data and bespoke marketing.',
    primaryCta: 'Schedule Consultation',
    secondaryCta: 'View Listings',
    heroImageUrl:
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'How We Advise',
    features: [
      { title: 'Valuation Precision', description: 'Micro-market comps and pricing strategy.' },
      { title: 'Editorial Staging', description: 'Architectural photography and design prep.' },
      { title: 'Private Network', description: 'Access to discreet off-market opportunities.' },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
        alt: 'Modern residence',
      },
      {
        url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
        alt: 'Open living space',
      },
      {
        url: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=900&q=80',
        alt: 'Kitchen architecture',
      },
    ],
    pricingTitle: 'Seller & Buyer Programs',
    plans: [
      {
        name: 'Buyer Advisory',
        price: '0%',
        period: 'retainer',
        features: ['Private neighborhood tours', 'Offer & inspection strategy', 'Closing coordination'],
        ctaLabel: 'Start Search',
      },
      {
        name: 'Full Listing Suite',
        price: 'Custom',
        period: 'commission',
        highlighted: true,
        features: ['Editorial staging & film', 'Targeted buyer outreach', 'Dedicated transaction lead'],
        ctaLabel: 'Request Valuation',
      },
    ],
    testimonialQuote:
      'Meridian positioned our home brilliantly and negotiated an above-ask offer in nine days.',
    testimonialAuthor: 'David & Claire Lin',
    testimonialRole: 'Home Sellers',
    faqItems: [
      {
        question: 'How far in advance should we meet before listing?',
        answer: 'Four to six weeks gives ample time for staging, photography, and pre-market prep.',
      },
    ],
    contactEmail: 'advisory@meridianrealty.com',
    contactPhone: '(555) 602-8800',
    contactAddress: '900 Congress Ave, Austin, TX',
    contactHours: 'Mon - Sat: 9:00 AM - 6:00 PM',
    aboutHeadline: 'Over $420M in closed residential volume',
    aboutParagraph:
      'Our advisors bring architectural literacy and disciplined negotiation to every transaction.',
    secondPageName: 'Listings',
    secondPageSlug: 'listings',
  }),
  buildSeedTemplate({
    name: 'Harbor Commercial Group',
    slug: 'harbor-commercial',
    category: 'Real Estate',
    description:
      'Commercial leasing and property management template for offices, retail, and mixed-use.',
    tags: ['commercial', 'leasing', 'property'],
    isFeatured: false,
    previewImageUrl:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#18181b',
        secondary: '#f4f4f5',
        accent: '#0369a1',
        background: '#ffffff',
        text: '#09090b',
      },
      fonts: { heading: 'Inter', body: 'Inter' },
      contentWidth: 1200,
    },
    brandName: 'Harbor Commercial',
    eyebrow: 'Commercial Leasing & Asset Advisory',
    headline: 'Strategic spaces for growing teams and retail brands.',
    subheadline:
      'Tenant representation, landlord leasing, and portfolio management across metro corridors.',
    primaryCta: 'Request Availability',
    secondaryCta: 'Our Services',
    heroImageUrl:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'Commercial Capabilities',
    features: [
      { title: 'Tenant Rep', description: 'Site selection and lease-term optimization.' },
      { title: 'Retail Placement', description: 'Foot-traffic analytics and corridor matching.' },
      { title: 'Asset Management', description: 'Proactive operations and tenant retention.' },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80',
        alt: 'Office suite',
      },
      {
        url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
        alt: 'Atrium lobby',
      },
      {
        url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80',
        alt: 'Workspace',
      },
    ],
    pricingTitle: 'Advisory Engagements',
    plans: [
      {
        name: 'Space Search',
        price: 'Retainer-Free',
        period: 'tenant rep',
        features: ['Shortlist & tours', 'TI allowance modeling', 'Lease redlines'],
        ctaLabel: 'Start Search',
      },
      {
        name: 'Portfolio Management',
        price: 'Custom',
        period: 'annual',
        highlighted: true,
        features: ['Leasing & renewals', 'Vendor oversight', 'Quarterly reporting'],
        ctaLabel: 'Talk to Team',
      },
    ],
    testimonialQuote: 'Harbor secured our flagship street-level retail space ahead of schedule.',
    testimonialAuthor: 'Maya Thompson',
    testimonialRole: 'VP Retail Operations',
    faqItems: [
      {
        question: 'What square footage range do you cover?',
        answer: 'We represent suites from 1,200 sq ft boutiques to 80,000 sq ft headquarters.',
      },
    ],
    contactEmail: 'leasing@harborcommercial.com',
    contactPhone: '(555) 219-4040',
    contactAddress: '200 State Street, Boston, MA',
    contactHours: 'Mon - Fri: 8:30 AM - 5:30 PM',
    aboutHeadline: 'Built for long-term commercial value',
    aboutParagraph:
      'Harbor advises institutional owners and independent founders with transparent market intelligence.',
    secondPageName: 'Properties',
    secondPageSlug: 'properties',
  }),

  // 4. Healthcare & Clinic (2 templates)
  buildSeedTemplate({
    name: 'Oakridge Family Clinic',
    slug: 'oakridge-clinic',
    category: 'Healthcare & Clinic',
    description:
      'Trustworthy primary care and family medicine template with clear hours, services, and patient FAQ.',
    tags: ['clinic', 'medical', 'primary care'],
    isFeatured: true,
    previewImageUrl:
      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#0f766e',
        secondary: '#f0fdfa',
        accent: '#0284c7',
        background: '#ffffff',
        text: '#0f172a',
      },
      fonts: { heading: 'Inter', body: 'Inter' },
      contentWidth: 1200,
    },
    brandName: 'Oakridge Clinic',
    eyebrow: 'Primary Care & Preventive Medicine',
    headline: 'Unhurried medical care centered around your whole family.',
    subheadline:
      'Same-week appointments, preventive diagnostics, and coordinated care from board-certified physicians.',
    primaryCta: 'Book Appointment',
    secondaryCta: 'Care Services',
    heroImageUrl:
      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'Patient-First Care',
    features: [
      { title: 'Same-Week Visits', description: 'Prompt in-person and telehealth scheduling.' },
      { title: 'On-Site Labs', description: 'Convenient bloodwork and preventive screenings.' },
      { title: 'Direct Messaging', description: 'Clear follow-up directly with your care team.' },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80',
        alt: 'Consultation',
      },
      {
        url: 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=900&q=80',
        alt: 'Clinic hall',
      },
      {
        url: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80',
        alt: 'Care team',
      },
    ],
    pricingTitle: 'Care & Membership Options',
    plans: [
      {
        name: 'Insurance Visit',
        price: 'Copay',
        period: 'standard plans',
        features: ['Annual wellness exams', 'Acute sick visits', 'Specialist referrals'],
        ctaLabel: 'Check Coverage',
      },
      {
        name: 'Direct Primary Care',
        price: '$110',
        period: 'per month',
        highlighted: true,
        features: ['Extended 45m visits', 'Included basic labs', 'Direct physician line'],
        ctaLabel: 'Join Care Plan',
      },
    ],
    testimonialQuote: 'Dr. Nair listened carefully and explained every lab result in plain language.',
    testimonialAuthor: 'Samuel Ortiz',
    testimonialRole: 'Patient since 2021',
    faqItems: [
      {
        question: 'Are you accepting new patients?',
        answer: 'Yes, we welcome new pediatric, adult, and senior patients.',
      },
    ],
    contactEmail: 'care@oakridgeclinic.com',
    contactPhone: '(555) 349-2200',
    contactAddress: '740 Oakridge Pkwy, Denver, CO',
    contactHours: 'Mon - Fri: 8:00 AM - 6:00 PM · Sat: 9:00 AM - 1:00 PM',
    aboutHeadline: 'Compassionate medicine built on continuity',
    aboutParagraph:
      'Oakridge physicians limit panel sizes so every visit allows meaningful conversation.',
    secondPageName: 'Care Services',
    secondPageSlug: 'services',
  }),
  buildSeedTemplate({
    name: 'Brightside Dental Studio',
    slug: 'brightside-dental',
    category: 'Healthcare & Clinic',
    description:
      'Modern dental practice template with gentle hygiene, cosmetic care, and transparent pricing.',
    tags: ['dental', 'clinic', 'orthodontics'],
    isFeatured: false,
    previewImageUrl:
      'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#1e293b',
        secondary: '#f8fafc',
        accent: '#0ea5e9',
        background: '#ffffff',
        text: '#0f172a',
      },
      fonts: { heading: 'Inter', body: 'Inter' },
      contentWidth: 1180,
    },
    brandName: 'Brightside Dental',
    eyebrow: 'Modern Preventive & Cosmetic Dentistry',
    headline: 'Calm, judgment-free dental care for confident smiles.',
    subheadline:
      'Digital 3D imaging, gentle cleanings, and transparent treatment plans without surprises.',
    primaryCta: 'Schedule Checkup',
    secondaryCta: 'Treatments',
    heroImageUrl:
      'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'Why Patients Switch to Brightside',
    features: [
      { title: 'Low-Radiation Scans', description: 'Instant 3D diagnostics with clear visuals.' },
      { title: 'Comfort Menu', description: 'Noise-canceling audio and gentle numbing.' },
      { title: 'Upfront Estimates', description: 'Clear cost breakdowns before any procedure.' },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80',
        alt: 'Dental suite',
      },
      {
        url: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=900&q=80',
        alt: 'Smile care',
      },
      {
        url: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&w=900&q=80',
        alt: 'Clinic lounge',
      },
    ],
    pricingTitle: 'New Patient Specials',
    plans: [
      {
        name: 'New Patient Exam',
        price: '$145',
        period: 'uninsured rate',
        features: ['Comprehensive exam', 'Digital X-rays', 'Gentle hygiene cleaning'],
        ctaLabel: 'Book Exam',
      },
      {
        name: 'Annual Smile Club',
        price: '$329',
        period: 'per year',
        highlighted: true,
        features: ['2 cleanings & exams', 'All routine X-rays', '15% off restorative care'],
        ctaLabel: 'Join Club',
      },
    ],
    testimonialQuote: 'I used to dread the dentist—Brightside completely changed that.',
    testimonialAuthor: 'Rachel Greenwald',
    testimonialRole: 'Teacher',
    faqItems: [
      {
        question: 'Do you accept PPO dental insurance?',
        answer: 'Yes, we submit claims for all major PPO plans on your behalf.',
      },
    ],
    contactEmail: 'hello@brightsidedental.com',
    contactPhone: '(555) 401-9911',
    contactAddress: '150 Cedar Street, Minneapolis, MN',
    contactHours: 'Mon - Thu: 7:30 AM - 5:00 PM · Fri: 8:00 AM - 2:00 PM',
    aboutHeadline: 'Dentistry designed around comfort and clarity',
    aboutParagraph:
      'Our clinicians combine digital precision with gentle chairside care.',
    secondPageName: 'Treatments',
    secondPageSlug: 'treatments',
  }),

  // 5. Agency & Consulting (2 templates)
  buildSeedTemplate({
    name: 'Northstar Advisory',
    slug: 'northstar-advisory',
    category: 'Agency & Consulting',
    description:
      'Sharp consulting and strategy firm template built for clarity, case impact, and lead capture.',
    tags: ['consulting', 'strategy', 'b2b'],
    isFeatured: true,
    previewImageUrl:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#09090b',
        secondary: '#f4f4f5',
        accent: '#2563eb',
        background: '#ffffff',
        text: '#09090b',
      },
      fonts: { heading: 'Inter', body: 'Inter' },
      contentWidth: 1200,
    },
    brandName: 'Northstar Advisory',
    eyebrow: 'Product & Growth Strategy',
    headline: 'Helping leadership teams turn complex bets into measurable growth.',
    subheadline:
      'Embedded senior partners for go-to-market architecture, pricing design, and operational scale.',
    primaryCta: 'Book Discovery Call',
    secondaryCta: 'Capabilities',
    heroImageUrl:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'Core Practice Areas',
    features: [
      { title: 'Go-To-Market', description: 'Positioning, ICP focus, and launch playbooks.' },
      { title: 'Pricing & Packaging', description: 'Margin-positive monetization architecture.' },
      { title: 'Operating Cadence', description: 'Executive KPIs and cross-functional alignment.' },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=80',
        alt: 'Workshop session',
      },
      {
        url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80',
        alt: 'Strategy team',
      },
      {
        url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80',
        alt: 'Boardroom review',
      },
    ],
    pricingTitle: 'Engagement Models',
    plans: [
      {
        name: 'Diagnostic Sprint',
        price: '$8,500',
        period: '2 weeks',
        features: ['Stakeholder interviews', 'Funnel & pricing audit', '90-day roadmap'],
        ctaLabel: 'Book Sprint',
      },
      {
        name: 'Fractional Partner',
        price: '$14,000',
        period: 'per month',
        highlighted: true,
        features: ['Weekly leadership cadence', 'Execution oversight', 'Board deck support'],
        ctaLabel: 'Partner With Us',
      },
    ],
    testimonialQuote:
      'Northstar sharpened our enterprise positioning and lifted net retention by 14 points.',
    testimonialAuthor: 'Priya Mehta',
    testimonialRole: 'CEO, LatticeWorks',
    faqItems: [
      {
        question: 'How quickly can an engagement begin?',
        answer: 'Diagnostic sprints typically kick off within 10 business days.',
      },
    ],
    contactEmail: 'partners@northstaradvisory.com',
    contactPhone: '(555) 812-0900',
    contactAddress: '350 Fifth Avenue, New York, NY',
    contactHours: 'Mon - Fri: 9:00 AM - 6:00 PM EST',
    aboutHeadline: 'Senior operators, zero junior handoffs',
    aboutParagraph:
      'Every Northstar engagement is led directly by former SaaS founders and revenue executives.',
    secondPageName: 'Capabilities',
    secondPageSlug: 'capabilities',
  }),
  buildSeedTemplate({
    name: 'Forma Digital Studio',
    slug: 'forma-digital',
    category: 'Agency & Consulting',
    description:
      'Design and engineering agency template showcasing sprints, retainers, and client work.',
    tags: ['design agency', 'branding', 'software'],
    isFeatured: false,
    previewImageUrl:
      'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#18181b',
        secondary: '#fafafa',
        accent: '#7c3aed',
        background: '#ffffff',
        text: '#09090b',
      },
      fonts: { heading: 'Inter', body: 'Inter' },
      contentWidth: 1200,
    },
    brandName: 'Forma Studio',
    eyebrow: 'Brand Systems & Product Design',
    headline: 'Digital products designed with craft and shipped at speed.',
    subheadline:
      'We partner with ambitious founders on visual identity, web systems, and production interfaces.',
    primaryCta: 'Start a Project',
    secondaryCta: 'See Work',
    heroImageUrl:
      'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'Studio Disciplines',
    features: [
      { title: 'Brand Identity', description: 'Typography, color systems, and art direction.' },
      { title: 'Product UI/UX', description: 'Design systems and interactive prototypes.' },
      { title: 'Web Engineering', description: 'Accessible, fast production web builds.' },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=900&q=80',
        alt: 'Design critique',
      },
      {
        url: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=900&q=80',
        alt: 'Interface work',
      },
      {
        url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
        alt: 'Analytics dashboard',
      },
    ],
    pricingTitle: 'Project Packages',
    plans: [
      {
        name: 'Brand & Web Launch',
        price: '$12k',
        period: '4 weeks',
        features: ['Visual identity kit', '5-page marketing site', 'CMS handoff'],
        ctaLabel: 'Book Launch',
      },
      {
        name: 'Design Partner',
        price: '$9k',
        period: 'monthly',
        highlighted: true,
        features: ['Dedicated senior designer', '48h turnaround', 'Unlimited Figma iterations'],
        ctaLabel: 'Start Retainer',
      },
    ],
    testimonialQuote: 'Forma delivered a cohesive identity and site that doubled inbound demos.',
    testimonialAuthor: 'Lucas Meyer',
    testimonialRole: 'Co-founder, Verve AI',
    faqItems: [
      {
        question: 'Do we own all source files and design tokens?',
        answer: 'Yes, full ownership transfers upon project milestones.',
      },
    ],
    contactEmail: 'hello@formastudio.co',
    contactPhone: '(555) 940-1122',
    contactAddress: '620 NW Glisan St, Portland, OR',
    contactHours: 'Mon - Fri: 9:30 AM - 6:00 PM PST',
    aboutHeadline: 'Small by design, senior across every discipline',
    aboutParagraph:
      'Forma is a 10-person studio focused on clarity, motion, and maintainable frontends.',
    secondPageName: 'Work',
    secondPageSlug: 'work',
  }),

  // 6. Fitness & Wellness (2 templates)
  buildSeedTemplate({
    name: 'Pulse Athletic Club',
    slug: 'pulse-athletic',
    category: 'Fitness & Wellness',
    description:
      'High-clarity strength and conditioning gym template with memberships and class schedule.',
    tags: ['gym', 'fitness', 'training'],
    isFeatured: true,
    previewImageUrl:
      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#18181b',
        secondary: '#f4f4f5',
        accent: '#dc2626',
        background: '#ffffff',
        text: '#09090b',
      },
      fonts: { heading: 'Inter', body: 'Inter' },
      contentWidth: 1200,
    },
    brandName: 'Pulse Athletic',
    eyebrow: 'Strength · Conditioning · Recovery',
    headline: 'Train with purpose, coach-led programming, and real community.',
    subheadline:
      'Small-group strength classes, open gym floor, and recovery lounge under one roof.',
    primaryCta: 'Claim 7-Day Trial',
    secondaryCta: 'Memberships',
    heroImageUrl:
      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'Built for Measurable Progress',
    features: [
      { title: 'Coach-Led Classes', description: 'Capped at 14 athletes for form feedback.' },
      { title: 'Open Floor', description: 'Competition racks, turf lane, and ergs.' },
      { title: 'Recovery Zone', description: 'Cold plunge and mobility studio included.' },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
        alt: 'Strength training',
      },
      {
        url: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=900&q=80',
        alt: 'Gym floor',
      },
      {
        url: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80',
        alt: 'Group session',
      },
    ],
    pricingTitle: 'Club Memberships',
    plans: [
      {
        name: 'Open Gym',
        price: '$99',
        period: 'per month',
        features: ['Full floor access', 'Locker rooms & showers', 'Mobility zone'],
        ctaLabel: 'Join Open Gym',
      },
      {
        name: 'All-Access Coaching',
        price: '$189',
        period: 'per month',
        highlighted: true,
        features: ['Unlimited group classes', 'Open gym + cold plunge', 'Quarterly check-in'],
        ctaLabel: 'Start 7-Day Trial',
      },
    ],
    testimonialQuote: 'Consistent programming and zero ego. Strongest I have felt in years.',
    testimonialAuthor: 'Marcus Cole',
    testimonialRole: 'Member, 3 years',
    faqItems: [
      {
        question: 'Is the 7-day trial suitable for beginners?',
        answer: 'Yes, every session scales to your current strength and experience.',
      },
    ],
    contactEmail: 'team@pulseathletic.com',
    contactPhone: '(555) 665-2020',
    contactAddress: '412 Fulton Market, Chicago, IL',
    contactHours: 'Mon - Fri: 5:30 AM - 9:00 PM · Sat - Sun: 7:00 AM - 5:00 PM',
    aboutHeadline: 'Coaching that meets you where you are',
    aboutParagraph:
      'Pulse replaces random workouts with structured 8-week strength cycles.',
    secondPageName: 'Memberships',
    secondPageSlug: 'memberships',
  }),
  buildSeedTemplate({
    name: 'Stillwater Yoga & Pilates',
    slug: 'stillwater-yoga',
    category: 'Fitness & Wellness',
    description:
      'Calm movement studio template for yoga, reformer pilates, and breathwork workshops.',
    tags: ['yoga', 'pilates', 'mindfulness'],
    isFeatured: false,
    previewImageUrl:
      'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#3f3f46',
        secondary: '#fafaf9',
        accent: '#65a30d',
        background: '#ffffff',
        text: '#18181b',
      },
      fonts: { heading: 'Georgia', body: 'Inter' },
      contentWidth: 1160,
    },
    brandName: 'Stillwater Studio',
    eyebrow: 'Yoga · Reformer Pilates · Breathwork',
    headline: 'Mindful strength and steady breath in a sunlit studio.',
    subheadline:
      'Daily mat flows, reformer sessions, and weekend restorative workshops for every body.',
    primaryCta: 'Intro Offer ($39)',
    secondaryCta: 'Class Passes',
    heroImageUrl:
      'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'Movement With Intention',
    features: [
      { title: 'Vinyasa & Yin', description: 'Balanced heat and deep recovery practices.' },
      { title: 'Reformer Pilates', description: 'Small 8-bed studio for core stability.' },
      { title: 'Evening Sound Baths', description: 'Weekly nervous-system reset sessions.' },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=900&q=80',
        alt: 'Yoga studio',
      },
      {
        url: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80',
        alt: 'Pilates alignment',
      },
      {
        url: 'https://images.unsplash.com/photo-1552196563-55cd4e45efb3?auto=format&fit=crop&w=900&q=80',
        alt: 'Morning flow',
      },
    ],
    pricingTitle: 'Studio Passes',
    plans: [
      {
        name: '2-Week Intro',
        price: '$39',
        period: 'unlimited mat',
        features: ['Unlimited mat yoga', 'Complimentary mat rental', 'Herbal tea bar'],
        ctaLabel: 'Claim Intro',
      },
      {
        name: 'Monthly Flow + Reformer',
        price: '$175',
        period: 'per month',
        highlighted: true,
        features: ['Unlimited mat classes', '4 reformer credits', '10% off workshops'],
        ctaLabel: 'Join Studio',
      },
    ],
    testimonialQuote: 'Stillwater feels like an exhale the moment you walk up the stairs.',
    testimonialAuthor: 'Nora Lindqvist',
    testimonialRole: 'Architect',
    faqItems: [
      {
        question: 'Do I need to bring my own mat?',
        answer: 'Complimentary mats, bolsters, and blocks are ready for every guest.',
      },
    ],
    contactEmail: 'hello@stillwaterstudio.com',
    contactPhone: '(555) 774-1880',
    contactAddress: '28 Pearl Street, Boulder, CO',
    contactHours: 'Daily: 6:30 AM - 8:30 PM',
    aboutHeadline: 'A community space rooted in steady practice',
    aboutParagraph:
      'Founded by longtime teachers, Stillwater emphasizes sustainable alignment over spectacle.',
    secondPageName: 'Passes',
    secondPageSlug: 'passes',
  }),

  // 7. Portfolio & Creator (2 templates)
  buildSeedTemplate({
    name: 'Elena Vance Portfolio',
    slug: 'elena-vance-portfolio',
    category: 'Portfolio & Creator',
    description:
      'Minimalist creative director and photographer portfolio with visual grid and inquiry flow.',
    tags: ['portfolio', 'photography', 'creative'],
    isFeatured: true,
    previewImageUrl:
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#09090b',
        secondary: '#f4f4f5',
        accent: '#18181b',
        background: '#ffffff',
        text: '#09090b',
      },
      fonts: { heading: 'Georgia', body: 'Inter' },
      contentWidth: 1180,
    },
    brandName: 'Elena Vance',
    eyebrow: 'Art Direction & Editorial Photography',
    headline: 'Visual storytelling for independent brands and cultural publications.',
    subheadline:
      'Selected commissions across hospitality, architecture, and tactile object campaigns.',
    primaryCta: 'Commission Inquiry',
    secondaryCta: 'Selected Works',
    heroImageUrl:
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'Creative Services',
    features: [
      { title: 'Campaign Direction', description: 'Concepting, casting, and on-set leadership.' },
      { title: 'Architectural Shoot', description: 'Natural-light spatial documentation.' },
      { title: 'Print & Lookbooks', description: 'Cohesive layout and color grading.' },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80',
        alt: 'Interior study',
      },
      {
        url: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=900&q=80',
        alt: 'Light & shadow',
      },
      {
        url: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=900&q=80',
        alt: 'Minimal living',
      },
    ],
    pricingTitle: 'Commission Formats',
    plans: [
      {
        name: 'Half-Day Editorial',
        price: '$2,200',
        period: 'shoot',
        features: ['4-hour studio or location', '25 retouched selects', 'Web & press license'],
        ctaLabel: 'Book Half-Day',
      },
      {
        name: 'Full Brand Campaign',
        price: '$5,400',
        period: 'production',
        highlighted: true,
        features: ['Full-day production', '60 graded selects + film', 'Commercial rights'],
        ctaLabel: 'Inquire Now',
      },
    ],
    testimonialQuote:
      'Elena captured our flagship space with warmth and restraint we use across every channel.',
    testimonialAuthor: 'Theo Laurent',
    testimonialRole: 'Founder, Maison Nord',
    faqItems: [
      {
        question: 'Do you travel for commissions?',
        answer: 'Yes, available worldwide from New York and London.',
      },
    ],
    contactEmail: 'studio@elenavance.co',
    contactPhone: '(555) 204-8820',
    contactAddress: '45 Crosby Street, New York, NY',
    contactHours: 'By appointment · Mon - Fri',
    aboutHeadline: 'Twelve years shooting architecture and quiet craft',
    aboutParagraph:
      'My work focuses on honest materials, natural daylight, and enduring composition.',
    secondPageName: 'Commissions',
    secondPageSlug: 'commissions',
  }),
  buildSeedTemplate({
    name: 'Samir Rao Engineering',
    slug: 'samir-rao-creator',
    category: 'Portfolio & Creator',
    description:
      'Independent software architect, technical writer, and advisor personal site.',
    tags: ['developer', 'creator', 'consultant'],
    isFeatured: false,
    previewImageUrl:
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#0f172a',
        secondary: '#f1f5f9',
        accent: '#0284c7',
        background: '#ffffff',
        text: '#0f172a',
      },
      fonts: { heading: 'Inter', body: 'Inter' },
      contentWidth: 1120,
    },
    brandName: 'Samir Rao',
    eyebrow: 'Staff Engineer · Technical Advisor',
    headline: 'Building resilient distributed systems and clear developer tools.',
    subheadline:
      'Writing about architecture trade-offs, mentoring engineering teams, and advising early startups.',
    primaryCta: 'Get in Touch',
    secondaryCta: 'Advisory',
    heroImageUrl:
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'Focus Areas',
    features: [
      { title: 'Architecture Reviews', description: 'Latency, data modeling, and scaling audits.' },
      { title: 'Engineering Mentorship', description: '1:1 coaching for staff and EM transitions.' },
      { title: 'Technical Workshops', description: 'Hands-on training for product teams.' },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=900&q=80',
        alt: 'Code architecture',
      },
      {
        url: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80',
        alt: 'Systems design',
      },
      {
        url: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=900&q=80',
        alt: 'Workspace setup',
      },
    ],
    pricingTitle: 'Advisory Availability',
    plans: [
      {
        name: 'Architecture Review',
        price: '$1,500',
        period: 'single session',
        features: ['Pre-read of RFCs & diagrams', '90-minute deep dive', 'Written recommendations'],
        ctaLabel: 'Book Review',
      },
      {
        name: 'Monthly Advisor',
        price: '$3,200',
        period: 'per month',
        highlighted: true,
        features: ['Async Slack access', 'Bi-weekly strategy calls', 'Hiring loop calibration'],
        ctaLabel: 'Apply for Slot',
      },
    ],
    testimonialQuote: 'Samir spotted the exact bottleneck that saved us months of re-architecture.',
    testimonialAuthor: 'Nina Alvarez',
    testimonialRole: 'CTO, FinchPay',
    faqItems: [
      {
        question: 'Are you open to speaking invitations?',
        answer: 'Yes, reach out with conference dates and topic focus.',
      },
    ],
    contactEmail: 'samir@samirrao.dev',
    contactPhone: '(555) 399-1010',
    contactAddress: 'San Francisco, CA (Remote Worldwide)',
    contactHours: 'Advisory hours: Tue - Thu',
    aboutHeadline: 'Pragmatic systems over hype',
    aboutParagraph:
      'Over a decade leading infrastructure and developer platform teams at high-growth startups.',
    secondPageName: 'Advisory',
    secondPageSlug: 'advisory',
  }),

  // 8. Local Services (2 templates)
  buildSeedTemplate({
    name: 'Craftsman Home & Electrical',
    slug: 'craftsman-electrical',
    category: 'Local Services',
    description:
      'Reliable trades and home service template featuring upfront service guarantees and fast booking.',
    tags: ['home services', 'electrical', 'contractor'],
    isFeatured: true,
    previewImageUrl:
      'https://images.unsplash.com/photo-1581578731548-c6464?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#1e293b',
        secondary: '#f8fafc',
        accent: '#ea580c',
        background: '#ffffff',
        text: '#0f172a',
      },
      fonts: { heading: 'Inter', body: 'Inter' },
      contentWidth: 1200,
    },
    brandName: 'Craftsman Electric',
    eyebrow: 'Licensed · Insured · Same-Day Dispatch',
    headline: 'Dependable residential electrical and smart-home upgrades.',
    subheadline:
      'Panel upgrades, EV chargers, lighting design, and safety inspections backed by a 5-year workmanship warranty.',
    primaryCta: 'Request Estimate',
    secondaryCta: 'View Services',
    heroImageUrl:
      'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'Why Homeowners Choose Us',
    features: [
      { title: 'Upfront Flat Quotes', description: 'Know the exact total before any work starts.' },
      { title: 'Clean Job Sites', description: 'Boot covers, drop cloths, and thorough cleanup.' },
      { title: '5-Year Warranty', description: 'Master electricians standing behind every job.' },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80',
        alt: 'Architectural lighting',
      },
      {
        url: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80',
        alt: 'Kitchen recessed lights',
      },
      {
        url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80',
        alt: 'Modern fixtures',
      },
    ],
    pricingTitle: 'Popular Service Packages',
    plans: [
      {
        name: 'Safety Inspection',
        price: '$129',
        period: 'flat fee',
        features: ['Full panel & breaker check', 'GFCI outlet testing', 'Written report'],
        ctaLabel: 'Book Inspection',
      },
      {
        name: 'EV Charger Install',
        price: '$890',
        period: 'starting at',
        highlighted: true,
        features: ['Level 2 hardwired setup', 'Permit & load calculation', '5-year warranty'],
        ctaLabel: 'Get Quote',
      },
    ],
    testimonialQuote: 'On time, neat conduit work, and zero surprise charges at checkout.',
    testimonialAuthor: 'Greg Kowalski',
    testimonialRole: 'Homeowner',
    faqItems: [
      {
        question: 'Do you handle city permits for panel upgrades?',
        answer: 'Yes, we pull all required municipal permits and coordinate inspection.',
      },
    ],
    contactEmail: 'dispatch@craftsmanelectric.com',
    contactPhone: '(555) 701-5500',
    contactAddress: '1900 Industrial Way, Columbus, OH',
    contactHours: 'Mon - Sat: 7:00 AM - 7:00 PM · 24/7 Emergency',
    aboutHeadline: 'Master tradespeople serving the metro since 2012',
    aboutParagraph:
      'Every technician is background-checked, state-licensed, and salaried—never commissioned.',
    secondPageName: 'Services',
    secondPageSlug: 'services',
  }),
  buildSeedTemplate({
    name: 'Verdant Landscape Design',
    slug: 'verdant-landscape',
    category: 'Local Services',
    description:
      'Outdoor living, landscaping, and seasonal maintenance template for local contractors.',
    tags: ['landscaping', 'gardening', 'outdoor'],
    isFeatured: false,
    previewImageUrl:
      'https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#14532d',
        secondary: '#f0fdf4',
        accent: '#15803d',
        background: '#ffffff',
        text: '#09090b',
      },
      fonts: { heading: 'Georgia', body: 'Inter' },
      contentWidth: 1200,
    },
    brandName: 'Verdant Landscapes',
    eyebrow: 'Design · Hardscaping · Ecological Care',
    headline: 'Native gardens and stonework crafted for four-season living.',
    subheadline:
      'Custom patio design, drought-tolerant planting, and attentive estate maintenance.',
    primaryCta: 'Book Site Walk',
    secondaryCta: 'Our Plans',
    heroImageUrl:
      'https://images.unsplash.com/photo-1558904541-efa843a96f01?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'Outdoor Craftsmanship',
    features: [
      { title: 'Native Plantings', description: 'Low-water perennials that thrive locally.' },
      { title: 'Stone & Cedar', description: 'Durable patios, paths, and pergolas.' },
      { title: 'Seasonal Care', description: 'Organic soil health and pruning schedules.' },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=900&q=80',
        alt: 'Garden path',
      },
      {
        url: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80',
        alt: 'Botanical beds',
      },
      {
        url: 'https://images.unsplash.com/photo-1598902108854-10e335adac99?auto=format&fit=crop&w=900&q=80',
        alt: 'Patio seating',
      },
    ],
    pricingTitle: 'Design & Care Plans',
    plans: [
      {
        name: 'Master Plan',
        price: '$1,250',
        period: 'design package',
        features: ['On-site topography walk', '2D planting & lighting plan', 'Install estimate'],
        ctaLabel: 'Book Walk',
      },
      {
        name: 'Estate Care',
        price: '$380',
        period: 'per month',
        highlighted: true,
        features: ['Bi-weekly garden care', 'Irrigation tuning', 'Seasonal mulching'],
        ctaLabel: 'Request Care',
      },
    ],
    testimonialQuote: 'They turned a sloped clay yard into our favorite outdoor room.',
    testimonialAuthor: 'Karen Cho',
    testimonialRole: 'Homeowner',
    faqItems: [
      {
        question: 'When is the best season to start landscape design?',
        answer: 'Late fall and winter planning ensures spring installation slots.',
      },
    ],
    contactEmail: 'hello@verdantlandscapes.com',
    contactPhone: '(555) 512-3090',
    contactAddress: '77 Orchard Lane, Raleigh, NC',
    contactHours: 'Mon - Fri: 8:00 AM - 5:00 PM',
    aboutHeadline: 'Ecological landscapes built to mature gracefully',
    aboutParagraph:
      'Our horticulturists and masons collaborate from initial sketch through multi-year growth.',
    secondPageName: 'Plans',
    secondPageSlug: 'plans',
  }),

  // 9. General Business (2 templates)
  buildSeedTemplate({
    name: 'Apex Precision Co.',
    slug: 'apex-precision',
    category: 'General Business',
    description:
      'Clean corporate and B2B service template adaptable to logistics, manufacturing, or local firms.',
    tags: ['business', 'corporate', 'b2b'],
    isFeatured: true,
    previewImageUrl:
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#0f172a',
        secondary: '#f8fafc',
        accent: '#2563eb',
        background: '#ffffff',
        text: '#0f172a',
      },
      fonts: { heading: 'Inter', body: 'Inter' },
      contentWidth: 1200,
    },
    brandName: 'Apex Precision',
    eyebrow: 'Operational Excellence',
    headline: 'Reliable partner infrastructure for modern businesses.',
    subheadline:
      'Streamlined fulfillment, quality assurance, and dedicated account teams built around your SLA.',
    primaryCta: 'Request Proposal',
    secondaryCta: 'Solutions',
    heroImageUrl:
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'Built for Reliability',
    features: [
      { title: '99.4% On-Time SLA', description: 'Tracked milestones and proactive alerts.' },
      { title: 'Dedicated Leads', description: 'Direct access to senior account managers.' },
      { title: 'Scalable Capacity', description: 'Flexible volume ramps without re-contracting.' },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80',
        alt: 'Operations hub',
      },
      {
        url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80',
        alt: 'Team collaboration',
      },
      {
        url: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=900&q=80',
        alt: 'Client briefing',
      },
    ],
    pricingTitle: 'Service Tiers',
    plans: [
      {
        name: 'Standard',
        price: '$1,800',
        period: 'per month',
        features: ['Core service SLA', 'Monthly reporting', 'Email & phone desk'],
        ctaLabel: 'Select Standard',
      },
      {
        name: 'Enterprise',
        price: '$4,200',
        period: 'per month',
        highlighted: true,
        features: ['Priority SLA', 'Dedicated account lead', 'Custom integrations'],
        ctaLabel: 'Request Quote',
      },
    ],
    testimonialQuote: 'Apex brought immediate predictability to our regional supply chain.',
    testimonialAuthor: 'Owen Gallagher',
    testimonialRole: 'COO, ClearLine',
    faqItems: [
      {
        question: 'What onboarding timeline should we expect?',
        answer: 'Most accounts complete onboarding within two weeks.',
      },
    ],
    contactEmail: 'sales@apexprecision.com',
    contactPhone: '(555) 440-1200',
    contactAddress: '1200 Commerce Blvd, Dallas, TX',
    contactHours: 'Mon - Fri: 8:00 AM - 6:00 PM CST',
    aboutHeadline: 'Trusted by 180+ regional and national partners',
    aboutParagraph:
      'Apex invests in transparent tooling and experienced teams so your operations never stall.',
    secondPageName: 'Solutions',
    secondPageSlug: 'solutions',
  }),
  buildSeedTemplate({
    name: 'Beacon Accounting & Tax',
    slug: 'beacon-accounting',
    category: 'General Business',
    description:
      'Professional advisory template for CPAs, bookkeepers, legal offices, and financial planners.',
    tags: ['accounting', 'finance', 'professional'],
    isFeatured: false,
    previewImageUrl:
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80',
    theme: {
      colors: {
        primary: '#1e293b',
        secondary: '#f8fafc',
        accent: '#0f766e',
        background: '#ffffff',
        text: '#0f172a',
      },
      fonts: { heading: 'Georgia', body: 'Inter' },
      contentWidth: 1180,
    },
    brandName: 'Beacon CPA',
    eyebrow: 'Accounting · Tax Strategy · Fractional CFO',
    headline: 'Clear financial visibility for small businesses and founders.',
    subheadline:
      'Monthly closes, proactive tax planning, and board-ready reporting without year-end surprises.',
    primaryCta: 'Schedule Intro Call',
    secondaryCta: 'Packages',
    heroImageUrl:
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1600&q=80',
    featuresTitle: 'Financial Clarity All Year',
    features: [
      { title: '10-Day Close', description: 'Clean monthly P&L and cash-flow statements.' },
      { title: 'Proactive Tax Prep', description: 'Quarterly projections and entity guidance.' },
      { title: 'Dedicated CPA', description: 'Consistent advisors who know your business.' },
    ],
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80',
        alt: 'Financial review',
      },
      {
        url: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=900&q=80',
        alt: 'Client partnership',
      },
      {
        url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80',
        alt: 'Firm office',
      },
    ],
    pricingTitle: 'Monthly Retainers',
    plans: [
      {
        name: 'Core Bookkeeping',
        price: '$550',
        period: 'per month',
        features: ['Monthly reconciliation', 'Financial statements', 'Annual tax filing'],
        ctaLabel: 'Start Core',
      },
      {
        name: 'Growth + Tax Advisory',
        price: '$1,150',
        period: 'per month',
        highlighted: true,
        features: ['Everything in Core', 'Quarterly tax projections', 'Cash-flow forecasting'],
        ctaLabel: 'Book Call',
      },
    ],
    testimonialQuote:
      'Beacon saved us 15 hours a month and cut our tax surprises down to zero.',
    testimonialAuthor: 'Hannah Park',
    testimonialRole: 'Founder, Olive & Loom',
    faqItems: [
      {
        question: 'Which accounting platforms do you support?',
        answer: 'We work primarily with QuickBooks Online, Xero, and Gusto.',
      },
    ],
    contactEmail: 'hello@beaconcpa.com',
    contactPhone: '(555) 833-7100',
    contactAddress: '101 Federal Street, Boston, MA',
    contactHours: 'Mon - Fri: 8:30 AM - 5:30 PM',
    aboutHeadline: 'Modern accounting built around plain answers',
    aboutParagraph:
      'Beacon pairs licensed CPAs with clean cloud workflows for fast-moving business owners.',
    secondPageName: 'Packages',
    secondPageSlug: 'packages',
  }),
];
