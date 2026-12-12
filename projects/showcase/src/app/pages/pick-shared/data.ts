import { RuPickOption, ruCircle, ruCircleCheck, ruCircleX, ruClock, ruLoaderCircle } from '@reazndev/ruby-ui';
import { TEAM } from '../demo-people';

/** Demo data shared by the picker pages. */
export const STATUSES: RuPickOption<string>[] = [
  { value: 'backlog', label: 'Backlog', icon: ruCircle, hint: '12' },
  { value: 'todo', label: 'Todo', icon: ruClock, hint: '8' },
  { value: 'progress', label: 'In progress', icon: ruLoaderCircle, hint: '5' },
  { value: 'done', label: 'Done', icon: ruCircleCheck, hint: '31' },
  { value: 'canceled', label: 'Canceled', icon: ruCircleX, hint: '2', disabled: true },
];

export const PEOPLE: RuPickOption<string>[] = TEAM
  .map(({ id, name }) => ({ value: id, label: name }))
  .sort((a, b) => a.label.localeCompare(b.label));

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
