import { DemoMessage } from '../ai-shared/chat-demo';

export interface Conversation {
  readonly id: string;
  readonly name: string;
  readonly preview: string;
  /** Minutes ago. */
  readonly ago: number;
  readonly unread: number;
  readonly status: 'online' | 'away' | 'busy' | 'offline' | null;
  readonly files: readonly { name: string; size: number }[];
  readonly history: readonly Omit<DemoMessage, 'id'>[];
}

export const CONVERSATIONS: readonly Conversation[] = [
  {
    id: 'release',
    name: 'Release notes',
    preview: 'Draft the changelog for 0.9',
    ago: 4,
    unread: 2,
    status: 'online',
    files: [
      { name: 'changelog.md', size: 8_400 },
      { name: 'commits.json', size: 182_000 },
    ],
    history: [
      { from: 'user', text: 'Draft the changelog for 0.9 from the merged pull requests.' },
      {
        from: 'assistant',
        text: `Here's a first pass, grouped by area:
- **Overlays.** Popover, tooltip, menu and dialog share one positioning stack.
- **Forms.** Tag input and split pane are new.
- **Motion.** Every duration now scales with the global speed.

Want me to add the breaking changes too?`,
      },
    ],
  },
  {
    id: 'billing',
    name: 'Billing question',
    preview: 'Why did spend jump on Tuesday?',
    ago: 52,
    unread: 1,
    status: 'away',
    files: [{ name: 'invoice-2026-11.pdf', size: 96_000 }],
    history: [
      { from: 'user', text: 'Why did spend jump on Tuesday?' },
      { from: 'assistant', text: 'The **nightly-evals** key ran twice on Tuesday: once on schedule and once by hand at 14:20. That doubled its tokens for the day.' },
    ],
  },
  {
    id: 'onboarding',
    name: 'Onboarding copy',
    preview: 'Shorter, and start buttons with a verb',
    ago: 60 * 5,
    unread: 0,
    status: null,
    files: [],
    history: [
      { from: 'user', text: 'Make the onboarding steps shorter, and start buttons with a verb.' },
      { from: 'assistant', text: '1. **Create a key.**\n2. **Send a request.**\n3. **Invite your team.**' },
    ],
  },
  {
    id: 'incident',
    name: 'Incident review',
    preview: 'Summary of the 502s last night',
    ago: 60 * 26,
    unread: 0,
    status: 'busy',
    files: [
      { name: 'timeline.csv', size: 12_300 },
      { name: 'grafana.png', size: 1_240_000 },
    ],
    history: [
      { from: 'user', text: 'Summarise the 502s from last night.' },
      { from: 'assistant', text: 'A deploy at 23:41 rotated the gateway pods before the new ones were ready. Errors lasted **6 minutes** and hit 3% of requests.' },
    ],
  },
  {
    id: 'naming',
    name: 'Naming ideas',
    preview: 'A name for the sliding number',
    ago: 60 * 24 * 4,
    unread: 0,
    status: 'offline',
    files: [],
    history: [
      { from: 'user', text: 'Give me a name for the sliding number component.' },
      { from: 'assistant', text: 'Keep it plain: **sliding number**. It says what it does and matches how people search for it.' },
    ],
  },
];
