import { sidebarSearch } from '@reazndev/ruby-ui/sidebar';

import { PAGE_GROUPS, PAGES, type ShowcasePage } from './registry';

export const COLLECTIONS = ['Core', 'Showpieces', 'Experimental'] as const;
export type Collection = (typeof COLLECTIONS)[number];

function collectionOf({ group }: ShowcasePage) {
  switch (group) {
    case 'Start':
    case 'Foundations':
    case 'Showpieces':
    case 'Experimental':
      return group;
    case 'Icons':
      return 'Foundations';
    case 'Blocks':
      return 'Showpieces';
    case 'Effects':
    case 'Pixel effects':
      return 'Experimental';
    case 'Actions':
    case 'Form controls':
    case 'Pickers':
    case 'Overlays':
    case 'Navigation':
    case 'Disclosure and lists':
    case 'Data display':
    case 'Charts':
    case 'Layout':
    case 'Feedback':
    case 'Media':
    case 'AI':
    case 'Patterns':
      return 'Core';
  }
}

const pages = new Map(PAGES.map((page) => [page.path, page]));
const variants = new Set(PAGES.flatMap((page) => page.variants ?? []));

export const FAMILIES = PAGES.filter((page) => !variants.has(page.path))
  .map((page) => ({
    page:
      page.familyTitle !== undefined && page.familyTitle !== ''
        ? { ...page, title: page.familyTitle }
        : page,
    demos: [page, ...(page.variants ?? []).map((path) => pages.get(path)!)],
    collection: collectionOf(page),
  }))
  .sort((a, b) => PAGE_GROUPS.indexOf(a.page.group) - PAGE_GROUPS.indexOf(b.page.group));

export const FAMILY_BY_PATH = new Map(
  FAMILIES.flatMap((family) => family.demos.map((demo) => [demo.path, family] as const)),
);

/** Search every collection and link straight to the matching demo, once per family. */
export function catalogPages(query: string): Array<{ page: ShowcasePage; collection: string }> {
  if (query.trim() === '') {
    return FAMILIES.filter(({ page }) => page.hidden !== true);
  }
  const score = sidebarSearch(query);
  return FAMILIES.filter(({ page }) => page.hidden !== true)
    .map(({ page, demos, collection }) => {
      const candidates = page === demos[0] ? demos : [page, ...demos];
      return candidates
        .map((demo) => ({
          page: demo,
          collection,
          score: score(demo.title, demo.aliases, [collection, demo.group]),
        }))
        .reduce((best, next) => (next.score > best.score ? next : best));
    })
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score);
}
