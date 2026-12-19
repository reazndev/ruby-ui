import {
  type RubyFooterColumn,
  type RubyLogo,
  type RubyPriceTier,
  type RubyProject,
  type RubyQuote,
} from '@reazndev/ruby-ui/blocks';

/** Demo content shared by the block pages and the landing page. */

export const HERO_WORDS = ['tactile', 'quick', 'calm', 'yours'] as const;

export const PROJECTS: readonly RubyProject[] = [
  {
    title: 'Fogline',
    meta: 'Pixel study · 2026',
    cover: 'media/wide-1.jpg',
    tags: ['Motion', 'Web'],
    text: 'A dithered ridge in fog that reacts to scroll. Built to test the pixel renderer at full screen.',
    href: '#',
  },
  {
    title: 'Ruby line',
    meta: 'Brand · 2026',
    cover: 'sig/cover-8.jpg',
    tags: ['Brand'],
    text: 'One stroke, one colour: the identity behind this library.',
    href: '#',
  },
  {
    title: 'Trailhead',
    meta: 'Product site · 2025',
    cover: 'media/hills-after.jpg',
    tags: ['Web'],
    text: 'A launch page for a hiking app, with a valley that parallaxes under the pointer.',
    href: '#',
  },
  {
    title: 'Rings',
    meta: 'iOS app · 2025',
    cover: 'sig/cover-6.jpg',
    tags: ['App', 'Motion'],
    text: 'A habit tracker whose rings fill as you make progress.',
    href: '#',
  },
  {
    title: 'Cloud sea',
    meta: 'Photo series · 2025',
    cover: 'sig/cover-5.jpg',
    tags: ['Motion'],
    text: 'A slow reveal of a sunset over the clouds.',
    href: '#',
  },
  {
    title: 'Sunset disc',
    meta: 'Album art · 2024',
    cover: 'sig/cover-3.jpg',
    tags: ['Brand'],
    text: 'Cover art and a matching visualiser.',
    href: '#',
  },
];

export const TIERS: readonly RubyPriceTier[] = [
  {
    name: 'Starter',
    blurb: 'For side projects.',
    monthly: 0,
    yearly: 0,
    cta: 'Start free',
    features: ['All components', 'Light and dark', 'Community help'],
  },
  {
    name: 'Pro',
    blurb: 'For one product team.',
    monthly: 24,
    yearly: 19,
    cta: 'Start trial',
    badge: 'Popular',
    features: ['Everything in Starter', 'Page blocks', 'Figma kit', 'Priority help'],
  },
  {
    name: 'Studio',
    blurb: 'For agencies.',
    monthly: 59,
    yearly: 47,
    cta: 'Talk to us',
    features: ['Everything in Pro', 'Unlimited clients', 'Custom themes'],
  },
];

export const LOGOS: readonly RubyLogo[] = [
  {
    label: 'Parcel Club',
    path: 'M2 6.5 12 1l10 5.5L12 12zM2 8.6l9 5V23l-9-5zM13 13.6l9-5v5.8l-9 5z',
  },
  {
    label: 'Rubylabs',
    path: 'M12 5.66C13.42 5.66 14.56 6.81 14.56 8.22C14.56 9.31 13.89 10.23 12.94 10.61V23L22.98 8.58L17.58 1H6.44L1.02 8.6L11.08 23V10.62C10.12 10.25 9.44 9.31 9.44 8.22C9.44 6.81 10.58 5.66 12 5.66Z',
  },
  {
    label: 'Riso 13',
    path: 'M2 12A10 10 0 0 1 12 2zM2 14.6 14.6 2a10 10 0 0 1 4 2L4 18.6a10 10 0 0 1-2-4zM5.4 20 20 5.4a10 10 0 0 1 2 4L9.4 22a10 10 0 0 1-4-2zM12 22l10-10a10 10 0 0 1-10 10z',
  },
  {
    label: 'Socket 9',
    path: 'M12 1a9 9 0 0 0-1.4 17.9L8 23h7l5-8A9 9 0 0 0 12 1Zm0 5.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7',
  },
  {
    label: 'Radio Miso',
    path: 'M1 11a2 2 0 0 1 4 0v3a2 2 0 0 1-4 0zM7 5a2 2 0 0 1 4 0v14a2 2 0 0 1-4 0zM13 8a2 2 0 0 1 4 0v8a2 2 0 0 1-4 0zM19 6a2 2 0 0 1 4 0v7a2 2 0 0 1-4 0z',
  },
  {
    label: 'ruu.by',
    path: 'M6.92 1.01L17.1 1.01C16.95 1.26 16.77 1.48 16.63 1.71L18.57 1.72C19.01 2.66 19.5 3.58 19.96 4.51C19.99 4.52 20.77 4.12 20.87 4.09L22.98 8.32L22.98 8.35L19.87 12.5C19.88 12.51 19.83 12.5 19.84 12.5L19.05 12.08C18.14 13.26 17.25 14.47 16.35 15.66L16.86 16.51L12.02 22.97L12 22.97L7.16 16.51L7.66 15.68L4.96 12.09L4.95 12.09L4.16 12.51L1.03 8.34L1.03 8.33L3.15 4.09C3.16 4.1 3.15 4.08 3.16 4.09L4.01 4.5L5.4 1.71L7.4 1.71C7.4 1.71 7.4 1.7 7.4 1.7C7.4 1.7 6.99 1.12 6.95 1.07C6.95 1.06 6.93 1.04 6.92 1.01ZM5.63 2.08L4.35 4.65L4.35 4.66L12 8.33C12 8.34 12 8.32 12 8.33L7.66 2.08L5.63 2.08ZM16.37 2.08L12.02 8.32C14.56 7.12 17.11 5.88 19.65 4.67L18.36 2.08L16.37 2.08ZM12 8.35C9.76 9.53 7.51 10.73 5.29 11.92L7.86 15.34L12 8.35L12 8.35ZM12.01 8.35L16.15 15.32C17 14.19 17.87 13.04 18.71 11.9C16.48 10.72 14.25 9.52 12.01 8.35Z',
  },
  { label: 'Gleis 7', path: 'M2 3h21L12 21H6l8.3-13H2zm0 7h8.6l-3.2 5H2z' },
  {
    label: 'Puddle',
    path: 'M1 14C1 8 9 2 16 2c4 0 7 3 7 8 0 6-7 12-14 12-5 0-8-3-8-8Zm6 0c0 4 10 0 10-4 0-4-10 0-10 4Z',
  },
  {
    label: 'Wet Paint',
    path: 'M2 4h20v8a2.5 2.5 0 0 1-5 0v-1a1 1 0 0 0-2 0v8a3 3 0 0 1-6 0v-5a1 1 0 0 0-2 0v1a2.5 2.5 0 0 1-5 0z',
  },
];

export const QUOTES: readonly RubyQuote[] = [
  {
    name: 'Carolyn Rhodes',
    role: 'Design lead, Riso 13',
    text: 'The corners alone sold it. Our app finally feels like one thing.',
  },
  {
    name: 'Filipe Lacroix',
    role: 'Founder, Radio Miso',
    text: 'We shipped the landing page in an afternoon and spent the rest tweaking the timing.',
  },
  {
    name: 'Noémie Morin',
    role: 'Engineer, Socket 9',
    text: 'Keyboard and screen readers just work. I stopped writing ARIA by hand.',
  },
  {
    name: 'Janne Hovd',
    role: 'Designer, Wet Paint',
    text: 'Slow motion mode is how I review every animation now.',
  },
  {
    name: 'Kathy Crawford',
    role: 'Studio owner',
    text: 'Clients point at the dot loaders before anything else.',
  },
  {
    name: 'Viraj Bharanya',
    role: 'CTO, Gleis 7',
    text: 'Tokens all the way down, so our brand colour was one line.',
  },
];

export const FAQ = [
  {
    question: 'Can I use it in a commercial project?',
    answer: 'Yes. Every plan includes a commercial licence for the projects it covers.',
  },
  {
    question: 'Does it work without JavaScript?',
    answer:
      'Surfaces fall back to CSS corners and paint until the shape engine runs, so pages render on the server.',
  },
  {
    question: 'How do I change the brand colour?',
    answer: 'Set the accent tokens once; every control, mark and focus ring follows.',
  },
  {
    question: 'What about reduced motion?',
    answer: 'It starts at Instant: nothing moves, and nothing breaks.',
  },
  { question: 'Can I cancel any time?', answer: 'Yes. You keep what you downloaded.' },
];

export const FOOTER: readonly RubyFooterColumn[] = [
  {
    heading: 'Product',
    links: [
      { label: 'Components', href: '#' },
      { label: 'Blocks', href: '#' },
      { label: 'Changelog', href: '#' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Docs', href: '#' },
      { label: 'Figma kit', href: '#' },
      { label: 'GitHub', href: '#' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About', href: '#' },
      { label: 'Contact', href: '#' },
    ],
  },
];
