/**
 * ClientBrief WP — Structured Onboarding Presets & Zero-PII Demo Seed
 */

export const ONBOARDING_PRESETS = {
  'agency-launch': {
    key: 'agency-launch',
    name: 'Agency Website Launch',
    description: 'Complete copy, proof, and brand assets for a client marketing site.',
    sections: [
      {
        section_key: 'hero',
        title: 'Hero Headline & Value Prop',
        prompt: 'One sharp sentence explaining who you help and the outcome, plus a 1–2 line subtitle and primary button label.',
        char_target: 240,
        is_required: 1,
      },
      {
        section_key: 'about',
        title: 'About & Brand Story',
        prompt: 'Share why the business exists, years of experience, and what makes your approach different from competitors.',
        char_target: 600,
        is_required: 1,
      },
      {
        section_key: 'services',
        title: 'Core Services (3–5 Items)',
        prompt: 'List each core service with a short name, 2-sentence outcome description, and optional starting price.',
        char_target: 800,
        is_required: 1,
      },
      {
        section_key: 'proof',
        title: 'Case Study & Testimonials',
        prompt: 'Provide 1–3 customer quotes (first name + role/company) and any key numbers (clients served, response time, awards).',
        char_target: 500,
        is_required: 0,
      },
      {
        section_key: 'faq',
        title: 'Top 5 Client FAQs',
        prompt: 'Answer the 5 questions prospects always ask on a sales call (pricing, timeline, onboarding, support, guarantees).',
        char_target: 700,
        is_required: 0,
      },
      {
        section_key: 'assets',
        title: 'Logos, Photos & Contact Details',
        prompt: 'Paste an HTTPS link (Google Drive, Dropbox, Figma) to high-res logo files and team/product photos, plus business hours & address.',
        char_target: 250,
        is_required: 1,
      },
    ],
  },
  'woocommerce-store': {
    key: 'woocommerce-store',
    name: 'WooCommerce Store Setup',
    description: 'Product positioning, policies, shipping rules, and launch promo assets.',
    sections: [
      {
        section_key: 'positioning',
        title: 'Store Hero & Announcement Bar',
        prompt: 'Draft the homepage banner headline, subheadline, and top announcement bar text (e.g. free shipping threshold).',
        char_target: 240,
        is_required: 1,
      },
      {
        section_key: 'products',
        title: 'Flagship Product Copy',
        prompt: 'Share names, materials/specs, price, SKU, and 3 benefit bullets for your top 3–5 products.',
        char_target: 900,
        is_required: 1,
      },
      {
        section_key: 'shipping',
        title: 'Shipping & Returns Policy',
        prompt: 'Exact dispatch windows, delivery zones, flat-rate/free shipping threshold, return window, and who pays return postage.',
        char_target: 600,
        is_required: 1,
      },
      {
        section_key: 'payments',
        title: 'Tax, Currency & Checkout Notes',
        prompt: 'Base currency, VAT/tax-inclusive pricing preference, payment methods you plan to accept, and gift-note/wholesale needs.',
        char_target: 300,
        is_required: 1,
      },
      {
        section_key: 'brand_media',
        title: 'Product Photography & Brand Kit',
        prompt: 'Paste an HTTPS link to clean product photos (minimum 1200px wide), logo variants, and brand color hex codes.',
        char_target: 200,
        is_required: 1,
      },
      {
        section_key: 'launch_promo',
        title: 'Launch Offer & Email Capture Copy',
        prompt: 'Optional launch discount code, first-order incentive, and 2-line footer newsletter prompt.',
        char_target: 250,
        is_required: 0,
      },
    ],
  },
  'local-clinic': {
    key: 'local-clinic',
    name: 'Local Clinic / Service Practice',
    description: 'Treatments, practitioner bios, booking logistics, and patient prep notes.',
    sections: [
      {
        section_key: 'overview',
        title: 'Practice Overview & Hours',
        prompt: 'Clinic intro paragraph, opening hours, emergency/after-hours note, and parking or transit directions.',
        char_target: 400,
        is_required: 1,
      },
      {
        section_key: 'treatments',
        title: 'Treatments & Service Menu',
        prompt: 'List each appointment type with typical duration, who it is best for, and transparent pricing if published.',
        char_target: 800,
        is_required: 1,
      },
      {
        section_key: 'team',
        title: 'Team Bios & Credentials',
        prompt: 'Short bio (3–4 sentences) for each practitioner including qualifications, languages spoken, and specialties.',
        char_target: 700,
        is_required: 1,
      },
      {
        section_key: 'prep_faq',
        title: 'First-Visit FAQ & Prep Notes',
        prompt: 'What should a new client bring? Cancellation policy? Insurance/reimbursement instructions?',
        char_target: 600,
        is_required: 0,
      },
      {
        section_key: 'location_assets',
        title: 'Photos, Map Pin & Booking Link',
        prompt: 'Paste an HTTPS folder link for interior/headshot photos plus your preferred online booking link.',
        char_target: 250,
        is_required: 1,
      },
    ],
  },
};

export function listPresets() {
  return Object.values(ONBOARDING_PRESETS).map(({ key, name, description, sections }) => ({
    key,
    name,
    description,
    section_count: sections.length,
  }));
}

export function buildDemoPortal() {
  return {
    id: 'demo-preview',
    title: 'Website Refresh — Luma Roast Coffee Co.',
    client_name: 'Luma Roast Coffee Co. (Fictional Demo)',
    preset: 'agency-launch',
    status: 'in_progress',
    brand_name: 'Northbeam Studio',
    brand_color: '#2563eb',
    expires_at: Math.floor(Date.now() / 1000) + 14 * 86400,
    approved_at: null,
    approval_receipt_hash: null,
    sections: [
      {
        id: 'sec_hero',
        sort_order: 1,
        section_key: 'hero',
        title: 'Hero Headline & Value Prop',
        prompt: 'One sharp sentence explaining who you help and the outcome, plus a 1–2 line subtitle and primary button label.',
        content_text:
          'Small-batch coffee roasted every Tuesday in Lisbon & shipped fresh.\n\nChoose a single-origin filter box or espresso blend delivered on your schedule. Skip or pause any week in two clicks.\n\nPrimary CTA: Start Your Coffee Box',
        char_target: 240,
        asset_url: 'https://example.com/luma-roast-hero-kit',
        asset_label: 'Figma Hero Banner Pack (sample link)',
        is_required: 1,
        status: 'ready',
      },
      {
        id: 'sec_about',
        sort_order: 2,
        section_key: 'about',
        title: 'About & Brand Story',
        prompt: 'Share why the business exists, years of experience, and what makes your approach different from competitors.',
        content_text:
          'Luma Roast started in 2022 as a two-person micro-roastery focused on clean, transparent direct-trade lots. Every bag prints the harvest month, roast date, farm altitude, and tasting notes in plain English.',
        char_target: 600,
        asset_url: '',
        asset_label: '',
        is_required: 1,
        status: 'draft',
      },
      {
        id: 'sec_services',
        sort_order: 3,
        section_key: 'services',
        title: 'Core Products & Subscriptions',
        prompt: 'List each core offering with a short name, 2-sentence description, and starting price.',
        content_text:
          '1. Filter Discovery Box (€16/mo) — Two rotating 250g seasonal single-origin bags roasted light for V60 and AeroPress.\n2. Daily Espresso Blend (€14/mo) — Balanced chocolate-hazelnut profile designed for home machines.\n3. Office Whole-Bean Plan (€89/mo) — 2 kg weekly delivery for teams up to 20.',
        char_target: 800,
        asset_url: '',
        asset_label: '',
        is_required: 1,
        status: 'ready',
      },
      {
        id: 'sec_proof',
        sort_order: 4,
        section_key: 'proof',
        title: 'Case Study & Testimonials',
        prompt: 'Provide 1–3 customer quotes (first name + role/company) and any key numbers.',
        content_text: '',
        char_target: 500,
        asset_url: '',
        asset_label: '',
        is_required: 0,
        status: 'empty',
      },
      {
        id: 'sec_faq',
        sort_order: 5,
        section_key: 'faq',
        title: 'Top 5 Client FAQs',
        prompt: 'Answer the 5 questions prospects always ask (shipping, grind options, pausing, wholesale, freshness).',
        content_text:
          'When do you ship? Orders placed before Monday 18:00 ship Tuesday morning.\nDo you grind beans? Yes — whole bean, espresso, moka pot, or pour-over.',
        char_target: 700,
        asset_url: '',
        asset_label: '',
        is_required: 0,
        status: 'draft',
      },
      {
        id: 'sec_assets',
        sort_order: 6,
        section_key: 'assets',
        title: 'Logos, Photos & Contact Details',
        prompt: 'Paste an HTTPS link (Google Drive, Dropbox, Figma) to high-res logo files and photos, plus pickup hours.',
        content_text: 'Roastery pickup bar: Wed–Fri, 10:00–17:00. Support response SLA: 1 business day.',
        char_target: 250,
        asset_url: 'https://example.com/luma-roast-brand-drive',
        asset_label: 'Brand Logos & Product Photos (sample link)',
        is_required: 1,
        status: 'ready',
      },
    ],
  };
}
