import { type RubyAvatarPerson } from '@reazndev/ruby-ui/display';

/** Demo data for the view transition pages: one small workspace, used by every demo. */

export type Tone = 'neutral' | 'success' | 'warning' | 'info' | 'danger';

const person = (name: string, status?: RubyAvatarPerson['status']): RubyAvatarPerson => ({
  name,
  status,
});

export const PEOPLE = {
  tess: person('Tess Ruby', 'online'),
  noah: person('Noah Kim', 'online'),
  ivy: person('Ivy Park', 'away'),
  deniz: person('Deniz Wiker'),
  mara: person('Mara Lind', 'busy'),
  jonas: person('Jonas Berg'),
};

export interface Project {
  id: string;
  name: string;
  team: string;
  /** Colour token of the project's swatch. */
  tone: string;
  summary: string;
  status: { label: string; tone: Tone };
  progress: number;
  lead: string;
  due: string;
  people: RubyAvatarPerson[];
}

export const PROJECTS: Project[] = [
  {
    id: 'shape',
    name: 'Shape engine',
    team: 'Foundations',
    tone: 'var(--accent)',
    summary: 'G2 corners and concave joins drawn as one SVG path per surface.',
    status: { label: 'On track', tone: 'success' },
    progress: 72,
    lead: 'Tess Ruby',
    due: 'Jan 12',
    people: [PEOPLE.tess, PEOPLE.noah, PEOPLE.jonas],
  },
  {
    id: 'motion',
    name: 'Motion',
    team: 'Foundations',
    tone: 'var(--info)',
    summary: 'One global speed, shared easing curves and directional blur.',
    status: { label: 'In review', tone: 'info' },
    progress: 90,
    lead: 'Noah Kim',
    due: 'Dec 20',
    people: [PEOPLE.noah, PEOPLE.ivy],
  },
  {
    id: 'icons',
    name: 'Icon set',
    team: 'Design',
    tone: 'var(--success)',
    summary: 'Lucide and Hugeicons redrawn on one anchor count so any icon morphs.',
    status: { label: 'At risk', tone: 'warning' },
    progress: 41,
    lead: 'Ivy Park',
    due: 'Jan 30',
    people: [PEOPLE.ivy, PEOPLE.mara, PEOPLE.deniz, PEOPLE.tess],
  },
  {
    id: 'docs',
    name: 'Docs',
    team: 'Platform',
    tone: 'var(--warning)',
    summary: 'A usage guide per component with generated API tables.',
    status: { label: 'On track', tone: 'success' },
    progress: 58,
    lead: 'Deniz Wiker',
    due: 'Feb 3',
    people: [PEOPLE.deniz, PEOPLE.jonas],
  },
];

export const ACTIVITY = [
  {
    day: 'Today',
    items: [
      { who: PEOPLE.noah, action: 'moved Motion to review', time: '10:24' },
      { who: PEOPLE.tess, action: 'merged concave joins into Shape engine', time: '09:02' },
    ],
  },
  {
    day: 'Yesterday',
    items: [
      { who: PEOPLE.ivy, action: 'flagged Icon set as at risk', time: '17:40' },
      { who: PEOPLE.deniz, action: 'generated the API tables for Docs', time: '14:15' },
      { who: PEOPLE.mara, action: 'joined the Design team', time: '11:03' },
    ],
  },
];

export interface Member {
  name: string;
  email: string;
  role: string;
  status: { label: string; tone: Tone };
  active: string;
}

export const MEMBERS: Member[] = [
  {
    name: 'Tess Ruby',
    email: 'tess@ruby.dev',
    role: 'Owner',
    status: { label: 'Active', tone: 'success' },
    active: 'Now',
  },
  {
    name: 'Noah Kim',
    email: 'noah@ruby.dev',
    role: 'Admin',
    status: { label: 'Active', tone: 'success' },
    active: '5 min ago',
  },
  {
    name: 'Ivy Park',
    email: 'ivy@ruby.dev',
    role: 'Editor',
    status: { label: 'Away', tone: 'warning' },
    active: '2 h ago',
  },
  {
    name: 'Deniz Wiker',
    email: 'deniz@ruby.dev',
    role: 'Editor',
    status: { label: 'Active', tone: 'success' },
    active: 'Yesterday',
  },
  {
    name: 'Mara Lind',
    email: 'mara@ruby.dev',
    role: 'Viewer',
    status: { label: 'Invited', tone: 'info' },
    active: '–',
  },
];

export interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: { label: string; tone: Tone };
}

export const INVOICES: Invoice[] = [
  { id: 'INV-0142', date: 'Dec 1, 2026', amount: 120, status: { label: 'Paid', tone: 'success' } },
  { id: 'INV-0131', date: 'Nov 1, 2026', amount: 120, status: { label: 'Paid', tone: 'success' } },
  { id: 'INV-0120', date: 'Oct 1, 2026', amount: 96, status: { label: 'Paid', tone: 'success' } },
];
