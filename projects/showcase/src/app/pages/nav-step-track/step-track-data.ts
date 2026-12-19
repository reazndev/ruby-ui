import { type RubyStepTrackStep } from '@reazndev/ruby-ui/navigation';

export const SETUP_STEPS = [
  'Create a project',
  'Invite your team',
  'Connect GitHub',
  'Write your first issue',
];

/** The track's steps when `done` of them are finished: the next one is current, the rest are ahead. */
export function trackSteps(done: number): RubyStepTrackStep[] {
  return SETUP_STEPS.map((label, i) => {
    if (i < done) {
      return { label, state: 'done' };
    }
    return { label, state: i === done ? 'current' : 'next' };
  });
}
