/** Demo data shared by the data pages. */
export interface Usage {
  id: number;
  provider: string;
  model: string;
  sessions: number;
  tokens: number;
  cost: number;
  status: 'active' | 'idle' | 'paused';
}

export const USAGE: Usage[] = [
  { id: 1, provider: 'codex', model: 'gpt-5.2', sessions: 24, tokens: 1483200, cost: 18.42, status: 'active' },
  { id: 2, provider: 'cursor', model: 'composer', sessions: 12, tokens: 642800, cost: 7.51, status: 'active' },
  { id: 3, provider: 'opencode', model: 'sonnet', sessions: 8, tokens: 318400, cost: 3.19, status: 'idle' },
  { id: 4, provider: 'claude', model: 'opus 5.5', sessions: 31, tokens: 2210900, cost: 41.07, status: 'active' },
  { id: 5, provider: 'zed', model: 'haiku', sessions: 5, tokens: 94100, cost: 0.62, status: 'paused' },
  { id: 6, provider: 'aider', model: 'deepseek', sessions: 9, tokens: 401300, cost: 2.4, status: 'idle' },
  { id: 7, provider: 'cline', model: 'gemini', sessions: 14, tokens: 712050, cost: 6.88, status: 'active' },
  { id: 8, provider: 'warp', model: 'fable', sessions: 3, tokens: 51700, cost: 0.9, status: 'paused' },
];

export interface FileRow {
  id: string;
  name: string;
  size: string;
}

export const FILES: FileRow[] = [
  { id: 'a', name: 'button.ts', size: '4.2 KB' },
  { id: 'b', name: 'button.scss', size: '6.8 KB' },
  { id: 'c', name: 'card.ts', size: '3.1 KB' },
  { id: 'd', name: 'card.scss', size: '2.4 KB' },
  { id: 'e', name: 'menu.ts', size: '9.7 KB' },
  { id: 'f', name: 'shape.ts', size: '12 KB' },
  { id: 'g', name: 'tokens.scss', size: '5.5 KB' },
];

const LEVELS = ['info', 'warn', 'debug', 'info', 'info'] as const;
const EVENTS = ['GET /api/usage', 'cache miss', 'shape redraw', 'POST /api/sessions', 'websocket ping', 'render 16ms'];

export interface LogRow {
  id: number;
  at: string;
  level: (typeof LEVELS)[number];
  message: string;
}

export const LOGS: LogRow[] = Array.from({ length: 10000 }, (_, i) => ({
  id: i + 1,
  at: new Date(Date.UTC(2026, 10, 19, 21, 0, 0) + i * 1370).toISOString().slice(11, 19),
  level: LEVELS[(i * 7) % LEVELS.length],
  message: `${EVENTS[(i * 5) % EVENTS.length]} #${(i * 2654435761) % 9973}`,
}));
