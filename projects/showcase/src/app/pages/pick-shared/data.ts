import {
  rubyCircle,
  rubyCircleCheck,
  rubyCircleX,
  rubyClock,
  rubyLoaderCircle,
} from '@reazndev/ruby-ui/icons';
import { type RubyPickOption } from '@reazndev/ruby-ui/pickers';
import { TEAM } from '@showcase/pages/demo-people';

/** Demo data shared by the picker pages. */
export const STATUSES: Array<RubyPickOption<string>> = [
  { value: 'backlog', label: 'Backlog', icon: rubyCircle, hint: '12' },
  { value: 'todo', label: 'Todo', icon: rubyClock, hint: '8' },
  { value: 'progress', label: 'In progress', icon: rubyLoaderCircle, hint: '5' },
  { value: 'done', label: 'Done', icon: rubyCircleCheck, hint: '31' },
  { value: 'canceled', label: 'Canceled', icon: rubyCircleX, hint: '2', disabled: true },
];

export const PEOPLE: Array<RubyPickOption<string>> = TEAM.map(({ id, name }) => ({
  value: id,
  label: name,
})).sort((a, b) => a.label.localeCompare(b.label));

export const LABELS: Array<RubyPickOption<string>> = [
  { value: 'bug', label: 'Bug', keywords: ['defect', 'broken'] },
  { value: 'feature', label: 'Feature', keywords: ['new'] },
  { value: 'design', label: 'Design', keywords: ['ui', 'visual'] },
  { value: 'perf', label: 'Performance', keywords: ['speed', 'slow'] },
  { value: 'a11y', label: 'Accessibility', keywords: ['a11y', 'screen reader'] },
  { value: 'docs', label: 'Documentation', keywords: ['readme'] },
  { value: 'infra', label: 'Infrastructure', keywords: ['ci', 'deploy'] },
  { value: 'security', label: 'Security', keywords: ['auth', 'cve'] },
];
