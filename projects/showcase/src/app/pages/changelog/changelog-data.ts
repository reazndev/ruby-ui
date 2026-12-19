import { type Changelog } from './changelog-types';

function isChangelog(data: unknown): data is Changelog {
  return (
    data !== null &&
    typeof data === 'object' &&
    'components' in data &&
    data.components !== null &&
    typeof data.components === 'object' &&
    'entries' in data &&
    Array.isArray(data.entries)
  );
}

let changelog: Promise<Changelog> | null = null;

/**
 * The changelog, fetched as data (tools/changelog/build.mjs writes changelog.json). Fetched once per
 * session and shared by the Changelog page and every docs page footer; a failed fetch is retried.
 */
export function loadChangelog(): Promise<Changelog> {
  changelog ??= fetch(new URL('changelog.json', document.baseURI))
    .then(async (r) => {
      if (!r.ok) {
        throw new Error(`changelog.json: ${r.status}`);
      }
      const data: unknown = await r.json();
      if (!isChangelog(data)) {
        throw new Error('Invalid changelog');
      }
      return data;
    })
    .catch((error: unknown) => {
      changelog = null;
      throw error;
    });
  return changelog;
}

const parse = (date: string) => new Date(`${date}T00:00:00`);

/** `Dec 10, 2026`, or `Dec 10` with `short`. */
export const formatDate = (date: string, short = false): string =>
  parse(date).toLocaleDateString('en', {
    month: 'short',
    day: 'numeric',
    year: short ? undefined : 'numeric',
  });
