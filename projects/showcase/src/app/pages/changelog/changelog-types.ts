export type ChangeType = 'Added' | 'Changed' | 'Fixed' | 'Removed';

/** A paragraph, or a bullet list, of an entry's text. */
export type ChangeBlock = { text: string } | { items: string[] };

export interface ChangeEntry {
  /** Short commit hash, or `first-build`. Also the entry's element id. */
  id: string;
  /** ISO date, `2026-12-10`. */
  date: string;
  version: string;
  breaking?: boolean;
  type: ChangeType;
  title: string;
  body: ChangeBlock[];
  /** Guide names from docs/components. */
  components: string[];
  pr?: number;
}

export interface Changelog {
  /** Every component an entry names, by guide name; `path` is null when it has no page. */
  components: Record<string, { name: string; path: string | null }>;
  /** Newest first. */
  entries: ChangeEntry[];
}

export interface LatestChange {
  id: string;
  date: string;
  title: string;
}
