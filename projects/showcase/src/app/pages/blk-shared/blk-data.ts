import {
  RubyFooterColumn,
  RubyLogo,
  RubyPriceTier,
  RubyProject,
  RubyQuote,
} from '@reazndev/ruby-ui/blocks';
import {
  rubyBox,
  rubyCloud,
  rubyCompass,
  rubyGlobe,
  rubyLayers,
  rubyPalette,
  rubyZap,
} from '@reazndev/ruby-ui/icons';

/** Demo content shared by the block pages and the landing page. */

export const HERO_WORDS = ['tactile', 'quick', 'calm', 'yours'] as const;

export const PROJECTS: readonly RubyProject[] = [
  { title: 'Fogline', meta: 'Pixel study · 2026', cover: 'media/wide-1.jpg', tags: ['Motion', 'Web'], text: 'A dithered ridge in fog that reacts to scroll. Built to test the pixel renderer at full screen.', href: '#' },
  { title: 'Ruby line', meta: 'Brand · 2026', cover: 'sig/cover-8.jpg', tags: ['Brand'], text: 'One stroke, one colour: the identity behind this library.', href: '#' },
  { title: 'Trailhead', meta: 'Product site · 2025', cover: 'media/hills-after.jpg', tags: ['Web'], text: 'A launch page for a hiking app, with a valley that parallaxes under the pointer.', href: '#' },
  { title: 'Rings', meta: 'iOS app · 2025', cover: 'sig/cover-6.jpg', tags: ['App', 'Motion'], text: 'A habit tracker whose rings fill as you make progress.', href: '#' },
  { title: 'Cloud sea', meta: 'Photo series · 2025', cover: 'sig/cover-5.jpg', tags: ['Motion'], text: 'A slow reveal of a sunset over the clouds.', href: '#' },
  { title: 'Sunset disc', meta: 'Album art · 2024', cover: 'sig/cover-3.jpg', tags: ['Brand'], text: 'Cover art and a matching visualiser.', href: '#' },
];

export const TIERS: readonly RubyPriceTier[] = [
  { name: 'Starter', blurb: 'For side projects.', monthly: 0, yearly: 0, cta: 'Start free', features: ['All components', 'Light and dark', 'Community help'] },
  { name: 'Pro', blurb: 'For one product team.', monthly: 24, yearly: 19, cta: 'Start trial', badge: 'Popular', features: ['Everything in Starter', 'Page blocks', 'Figma kit', 'Priority help'] },
  { name: 'Studio', blurb: 'For agencies.', monthly: 59, yearly: 47, cta: 'Talk to us', features: ['Everything in Pro', 'Unlimited clients', 'Custom themes'] },
];

export const LOGOS: readonly RubyLogo[] = [
  { label: 'Parcel Club', icon: rubyBox },
  { label: 'Riso 13', icon: rubyLayers },
  { label: 'Socket 9', icon: rubyZap },
  { label: 'Radio Miso', icon: rubyGlobe },
  { label: 'Gleis 7', icon: rubyCompass },
  { label: 'Puddle', icon: rubyCloud },
  { label: 'Wet Paint', icon: rubyPalette },
];

export const QUOTES: readonly RubyQuote[] = [
  { name: 'Carolyn Rhodes', role: 'Design lead, Riso 13', text: 'The corners alone sold it. Our app finally feels like one thing.' },
  { name: 'Filipe Lacroix', role: 'Founder, Radio Miso', text: 'We shipped the landing page in an afternoon and spent the rest tweaking the timing.' },
  { name: 'Noémie Morin', role: 'Engineer, Socket 9', text: 'Keyboard and screen readers just work. I stopped writing ARIA by hand.' },
  { name: 'Janne Hovd', role: 'Designer, Wet Paint', text: 'Slow motion mode is how I review every animation now.' },
  { name: 'Kathy Crawford', role: 'Studio owner', text: 'Clients point at the dot loaders before anything else.' },
  { name: 'Viraj Bharanya', role: 'CTO, Gleis 7', text: 'Tokens all the way down, so our brand colour was one line.' },
];

export const FAQ = [
  { question: 'Can I use it in a commercial project?', answer: 'Yes. Every plan includes a commercial licence for the projects it covers.' },
  { question: 'Does it work without JavaScript?', answer: 'Surfaces fall back to CSS corners and paint until the shape engine runs, so pages render on the server.' },
  { question: 'How do I change the brand colour?', answer: 'Set the accent tokens once; every control, mark and focus ring follows.' },
  { question: 'What about reduced motion?', answer: 'It starts at Instant: nothing moves, and nothing breaks.' },
  { question: 'Can I cancel any time?', answer: 'Yes. You keep what you downloaded.' },
];

export const FOOTER: readonly RubyFooterColumn[] = [
  { heading: 'Product', links: [{ label: 'Components', href: '#' }, { label: 'Blocks', href: '#' }, { label: 'Changelog', href: '#' }] },
  { heading: 'Resources', links: [{ label: 'Docs', href: '#' }, { label: 'Figma kit', href: '#' }, { label: 'GitHub', href: '#' }] },
  { heading: 'Company', links: [{ label: 'About', href: '#' }, { label: 'Contact', href: '#' }] },
];
