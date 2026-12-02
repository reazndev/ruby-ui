import { RuStoryUser } from '@reazndev/ruby-ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

export const SOC_IMPORTS = [LAY_IMPORTS] as const;
export const SOC_STYLES = LAY_STYLES;

export const MIN = 60_000;
export const HOUR = 60 * MIN;
/** A time this long before the page loaded. */
export const ago = (ms: number): number => Date.now() - ms;

export const PHOTOS = {
  dunes: 'demo/pixel-dunes.jpg',
  orbs: 'demo/pixel-orbs.jpg',
  ring: 'demo/pixel-ring.jpg',
  wide1: 'media/wide-1.jpg',
  wide3: 'media/wide-3.jpg',
  wide6: 'media/wide-6.jpg',
  c1: 'sig/cover-1.jpg',
  c2: 'sig/cover-2.jpg',
  c3: 'sig/cover-3.jpg',
  c4: 'sig/cover-4.jpg',
  c5: 'sig/cover-5.jpg',
  c6: 'sig/cover-6.jpg',
  c7: 'sig/cover-7.jpg',
  c8: 'sig/cover-8.jpg',
  loop: 'demo/pixel-loop.webm',
} as const;

const item = (id: string, src: string, alt: string, at: number, kind?: 'video') => ({ id, src, alt, postedAt: ago(at), kind });

/** People with stories, from fresh to fully seen. */
export const STORY_USERS: RuStoryUser[] = [
  {
    id: 'mia',
    name: 'Mia Chen',
    avatar: PHOTOS.c2,
    items: [
      item('mia-1', PHOTOS.c6, 'Light leaking through a window', 50 * MIN),
      item('mia-2', PHOTOS.dunes, 'Pixel dunes at dusk', 38 * MIN),
      item('mia-3', PHOTOS.loop, 'A looping pixel animation', 12 * MIN, 'video'),
    ],
  },
  {
    id: 'linus',
    name: 'Linus Park',
    avatar: PHOTOS.orbs,
    close: true,
    items: [item('linus-1', PHOTOS.c4, 'Warm gradient over soft hills', 2 * HOUR), item('linus-2', PHOTOS.wide6, 'A wide street at night', HOUR)],
  },
  {
    id: 'noor',
    name: 'Noor Haddad',
    items: [
      item('noor-1', PHOTOS.c1, 'Cover art in blue', 5 * HOUR),
      item('noor-2', PHOTOS.c3, 'Cover art in green', 4 * HOUR),
      item('noor-3', PHOTOS.c5, 'Cover art in amber', 3 * HOUR),
      item('noor-4', PHOTOS.c7, 'Cover art in violet', 2 * HOUR),
    ],
    seen: 2,
  },
  {
    id: 'theo',
    name: 'Theo Grant',
    avatar: PHOTOS.ring,
    items: [item('theo-1', PHOTOS.wide1, 'Mountains under fog', 7 * HOUR)],
  },
  {
    id: 'mara',
    name: 'Mara Ruiz',
    items: [item('mara-1', PHOTOS.c8, 'A quiet poster', 9 * HOUR), item('mara-2', PHOTOS.wide3, 'Shore at noon', 8 * HOUR)],
    seen: 2,
  },
  {
    id: 'ian',
    name: 'Ian Okafor',
    avatar: PHOTOS.dunes,
    items: [item('ian-1', PHOTOS.ring, 'A ring of pixels', 11 * HOUR)],
    seen: 1,
  },
  {
    id: 'yuki',
    name: 'Yuki Mori',
    items: [item('yuki-1', PHOTOS.orbs, 'Glowing orbs', 13 * HOUR), item('yuki-2', PHOTOS.c2, 'A cover in pink', 12 * HOUR)],
  },
  {
    id: 'ravi',
    name: 'Ravi Shah',
    items: [item('ravi-1', PHOTOS.c5, 'A cover in amber', 20 * HOUR)],
    seen: 1,
  },
];

export interface DemoComment {
  id: string;
  author: string;
  src?: string;
  text: string;
  at: number;
  likes: number;
  liked?: boolean;
  badge?: string;
  replies?: DemoComment[];
  more?: number;
}

export const COMMENTS: DemoComment[] = [
  {
    id: 'c1',
    author: 'Linus Park',
    src: PHOTOS.orbs,
    text: 'The way the light falls on the left dune is unreal. Was this the first pass or did you tweak the palette after?',
    at: 3 * HOUR,
    likes: 24,
    replies: [
      { id: 'c1r1', author: 'Mia Chen', src: PHOTOS.c2, badge: 'Author', text: 'First pass! I only nudged the shadows a little.', at: 2 * HOUR, likes: 6 },
      { id: 'c1r2', author: 'Theo Grant', src: PHOTOS.ring, text: 'Same question, it looks hand-painted.', at: HOUR, likes: 1 },
    ],
    more: 3,
  },
  {
    id: 'c2',
    author: 'Noor Haddad',
    text: 'Saving this for my moodboard.',
    at: 40 * MIN,
    likes: 3,
    liked: true,
  },
  {
    id: 'c3',
    author: 'Ian Okafor',
    src: PHOTOS.dunes,
    text: 'Print it. I would buy one.',
    at: 6 * MIN,
    likes: 0,
  },
];
