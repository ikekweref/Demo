/**
 * Every word on the page. KESTREL is a placeholder brand for a residential
 * builder: the company, the families, the projects, timescales and promises
 * are illustrative, and the page says so. Replace this file — and check every
 * promise with the real builder — before shipping.
 */

export const brand = {
  name: 'Kestrel',
  wordmark: 'Kestrel',
  email: 'hello@kestrel-homes.example',
};

export const nav = [
  {label: 'Our homes', href: '#projects'},
  {label: 'How it works', href: '#method'},
  {label: 'What we build', href: '#services'},
];

export const hero = {
  title: 'Homecoming',
  kicker: 'Family homes, extensions and lofts',
  veil: 'Scroll to break ground',
  site: 'A family home · placeholder plot',
  /** Programme length and finished floor area the readouts count to. */
  weeks: 30,
  areaM2: 186,
};

export const intro = {
  eyebrow: 'Homes we’ve built',
  heading: 'More room for the life you already have.',
  body: 'Four families, four builds, and everyone still on speaking terms. Placeholder stories for this concept.',
};

export const projects = [
  {tag: '2025 · 14 weeks', title: 'The kitchen extension', body: 'A glass-roofed kitchen where a family of five finally eats at one table. They lived at home throughout.', art: 'extension'},
  {tag: '2025 · 9 weeks', title: 'The loft bedroom', body: 'A fourth bedroom and a shower room under the eaves, so the teenagers stopped sharing.', art: 'loft'},
  {tag: '2024 · 38 weeks', title: 'The new family home', body: 'Four bedrooms on a garden plot, a short walk from the school gate.', art: 'newbuild'},
  {tag: '2026 · 5 weeks', title: 'The garden room', body: 'An insulated office at the end of the garden. The commute is forty steps.', art: 'gardenroom'},
] as const;

/** Stages of a build, in drawing order. */
export const method = {
  eyebrow: 'How it works',
  heading: 'From your kitchen table to your keys.',
  stages: [
    {week: 'Week 0', title: 'A visit, not a sales pitch', body: 'We walk round the house with you, listen to how your family lives, and talk honestly about budget.'},
    {week: 'Week 3', title: 'Drawings and one fixed price', body: 'Plans, planning permission and building regulations handled for you. One itemised price, in writing, before anything starts.'},
    {week: 'Week 8', title: 'The build, without the chaos', body: 'One named site lead, a tidy site every evening, quiet hours around the school run, and a photo update every Friday.'},
    {week: 'Week 30', title: 'Keys, and we come back', body: 'A walk-round together, every guarantee in one folder, and a visit at six months to put right anything that has settled.'},
  ],
};

export const services = {
  eyebrow: 'What we build',
  heading: 'Room for every stage of family life.',
  note: 'Timescales illustrative — every home is different.',
  items: [
    {name: 'Lofts and renovations', weeks: 10, lines: ['Loft bedrooms, en-suites and dormers', 'Whole-house renovations, room by room', 'Insulation and upgrades that cut the bills'], cta: 'Ask about a loft'},
    {name: 'Extensions', weeks: 16, lines: ['Kitchen, living and wraparound extensions', 'Stay living at home while we build', 'Planning and party-wall paperwork handled'], cta: 'Ask about an extension', featured: true},
    {name: 'New family homes', weeks: 38, lines: ['From an empty plot to the keys', 'Designed around how your family lives', 'A ten-year structural warranty at handover'], cta: 'Ask about a new home'},
  ],
};

export const quote = {
  eyebrow: 'Get started',
  heading: 'Tell us about your home.',
  body: 'No pressure and no jargon. A real person, not a call centre, replies within two working days.',
  stepsLabel: 'What happens next',
  steps: [
    {title: 'We call you back', body: 'Within two working days, at a time that suits — evenings included.'},
    {title: 'A free home visit', body: 'An hour at your kitchen table, looking at the space and what you need from it.'},
    {title: 'A written, fixed price', body: 'Itemised, so you can see exactly where the money goes. No obligation.'},
  ],
  cta: 'Book a free home visit',
};
