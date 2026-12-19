// Keep the 10,000 virtual rows out of the Table and Selectable List route chunks.
const LEVELS = ['info', 'warn', 'debug', 'info', 'info'] as const;
const EVENTS = [
  'GET /api/usage',
  'cache miss',
  'shape redraw',
  'POST /api/sessions',
  'websocket ping',
  'render 16ms',
];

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
