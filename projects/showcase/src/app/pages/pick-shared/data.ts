import { RuPickOption, ruCircle, ruCircleCheck, ruCircleX, ruClock, ruLoaderCircle } from '@reazndev/ruby-ui';

/** Demo data shared by the picker pages. */
export const STATUSES: RuPickOption<string>[] = [
  { value: 'backlog', label: 'Backlog', icon: ruCircle, hint: '12' },
  { value: 'todo', label: 'Todo', icon: ruClock, hint: '8' },
  { value: 'progress', label: 'In progress', icon: ruLoaderCircle, hint: '5' },
  { value: 'done', label: 'Done', icon: ruCircleCheck, hint: '31' },
  { value: 'canceled', label: 'Canceled', icon: ruCircleX, hint: '2', disabled: true },
];

export const PEOPLE: RuPickOption<string>[] = [
  'Ada Lovelace',
  'Alan Turing',
  'Barbara Liskov',
  'Claude Shannon',
  'Donald Knuth',
  'Edsger Dijkstra',
  'Frances Allen',
  'Grace Hopper',
  'Hedy Lamarr',
  'John McCarthy',
  'Katherine Johnson',
  'Linus Torvalds',
  'Margaret Hamilton',
  'Radia Perlman',
  'Tim Berners-Lee',
].map((name) => ({ value: name.toLowerCase().replace(/\W+/g, '-'), label: name }));

export const LABELS: RuPickOption<string>[] = [
  { value: 'bug', label: 'Bug', keywords: ['defect', 'broken'] },
  { value: 'feature', label: 'Feature', keywords: ['new'] },
  { value: 'design', label: 'Design', keywords: ['ui', 'visual'] },
  { value: 'perf', label: 'Performance', keywords: ['speed', 'slow'] },
  { value: 'a11y', label: 'Accessibility', keywords: ['a11y', 'screen reader'] },
  { value: 'docs', label: 'Documentation', keywords: ['readme'] },
  { value: 'infra', label: 'Infrastructure', keywords: ['ci', 'deploy'] },
  { value: 'security', label: 'Security', keywords: ['auth', 'cve'] },
];
