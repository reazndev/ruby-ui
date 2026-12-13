import { Changelog } from './changelog-types';

const DAY = 86_400_000;
/** How long a page counts as recently changed in the sidebar. */
const RECENT_DAYS = 14;

let changelog: Promise<Changelog> | null = null;

/**
 * The changelog, fetched as data (tools/changelog/build.mjs writes changelog.json). Fetched once per
 * session and shared by the Changelog page and every docs page footer; a failed fetch is retried.
 */
export function loadChangelog(): Promise<Changelog> {
  changelog ??= fetch(new URL('changelog.json', document.baseURI))
    .then((r) => {
      if (!r.ok) throw new Error(`changelog.json: ${r.status}`);
      return r.json() as Promise<Changelog>;
    })
    .catch((error: unknown) => {
      changelog = null;
      throw error;
    });
  return changelog;
}

const parse = (date: string) => new Date(`${date}T00:00:00`);

/** `Dec 10, 2026`, or `Dec 10` with `short`. */
export const formatDate = (date: string, short = false) =>
  parse(date).toLocaleDateString('en', { month: 'short', day: 'numeric', year: short ? undefined : 'numeric' });

export const isRecent = (date: string) => Date.now() - parse(date).getTime() < RECENT_DAYS * DAY;
