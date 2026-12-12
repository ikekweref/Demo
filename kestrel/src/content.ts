/**
 * Every word on the page. KESTREL is a placeholder brand — the company,
 * projects, programmes and dates are illustrative, and the page says so.
 * Replace this file before shipping a real contractor's site.
 */

export const brand = {
  name: 'Kestrel',
  wordmark: 'KESTREL',
  email: 'hello@kestrel-build.example',
};

export const nav = [
  {label: 'Projects', href: '#projects'},
  {label: 'Method', href: '#method'},
  {label: 'Services', href: '#services'},
  {label: 'Quote', href: '#quote'},
];

export const hero = {
  title: 'GROUND UP',
  kicker: 'Design and build · a concept contractor',
  site: 'Plot 7 · Canal Basin · placeholder site',
  /** Programme length and finished height the readouts count to. */
  days: 412,
  heightM: 48,
  floors: 12,
};

export const intro = {
  eyebrow: 'Recent work',
  heading: 'Built, handed over, still standing.',
  body: 'Four projects from the last three years, frame by frame. Placeholder work for this concept.',
};

export const projects = [
  {tag: '2024 · 14 months', title: 'Canal Basin Apartments', body: 'Nine storeys, 86 homes, a steel frame topped out in 31 weeks.', art: 'apartments'},
  {tag: '2025 · 11 months', title: 'Northgate Primary', body: 'A two-storey timber-frame school, built around a term that never stopped.', art: 'school'},
  {tag: '2025 · 7 months', title: 'Riverside Logistics', body: '18,000 m² of portal frame, weathertight before the first frost.', art: 'warehouse'},
  {tag: '2026 · 5 months', title: 'Mill Lane Footbridge', body: 'A 42 m span, lifted into place in one night with the line closed.', art: 'bridge'},
] as const;

/** Stages of a build, in drawing order. */
export const method = {
  eyebrow: 'Method',
  heading: 'Plot to keys, drawn as you scroll.',
  stages: [
    {week: 'Week 0', title: 'Survey and design', body: 'Topographic survey, ground investigation and a design-and-build offer you can hold us to.'},
    {week: 'Week 6', title: 'Groundworks', body: 'Piling, drainage and a slab poured level to within 3 mm. The part nobody sees, done first and done right.'},
    {week: 'Week 18', title: 'Frame and envelope', body: 'Steel up a floor a week. The building is weathertight before the fit-out crews arrive.'},
    {week: 'Week 52', title: 'Handover', body: 'Snagging, as-built drawings and the keys. The twelve-month aftercare visit is already in the diary.'},
  ],
};

export const services = {
  eyebrow: 'Services',
  heading: 'Three ways we build.',
  note: 'Programmes illustrative — every site is different.',
  items: [
    {name: 'Homes', weeks: 30, lines: ['Houses and low-rise apartments', 'Timber or masonry frame', 'Warranty-backed handover'], cta: 'Quote a home build'},
    {name: 'Commercial', weeks: 52, lines: ['Offices, schools and clinics', 'Steel and concrete frames to 12 storeys', 'Live-site logistics, fully modelled'], cta: 'Quote a commercial build', featured: true},
    {name: 'Fit-out', weeks: 16, lines: ['Cat A and Cat B fit-outs', 'Work inside occupied buildings', 'Energy retrofits'], cta: 'Quote a fit-out'},
  ],
};

export const quote = {
  eyebrow: 'Quote',
  heading: 'Tell us about the site.',
  body: 'An estimator, not a form-bot, replies within two working days. No obligation.',
  /** Illustrative next start slot for the countdown. */
  slot: '2027-03-01T07:30:00Z',
  slotLabel: 'Next site start slot (illustrative)',
};
