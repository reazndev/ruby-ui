import { PAGES, PAGE_GROUPS, ShowcasePage } from './registry';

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
    case 'Effects':
    case 'Pixel effects':
      return 'Experimental';
    default:
      return 'Core';
  }
}

const pages = new Map(PAGES.map((page) => [page.path, page]));
const variants = new Set(PAGES.flatMap((page) => page.variants ?? []));

export const FAMILIES = PAGES.filter((page) => !variants.has(page.path))
  .map((page) => ({
    page: page.familyTitle ? { ...page, title: page.familyTitle } : page,
    demos: [page, ...(page.variants ?? []).map((path) => pages.get(path)!)],
    collection: collectionOf(page),
  }))
  .sort((a, b) => PAGE_GROUPS.indexOf(a.page.group) - PAGE_GROUPS.indexOf(b.page.group));

export const FAMILY_BY_PATH = new Map(FAMILIES.flatMap((family) => family.demos.map((demo) => [demo.path, family] as const)));

/** Search every collection and link straight to the matching demo, once per family. */
export function catalogPages(query: string) {
  const q = query.trim().toLowerCase();
  const matches = (name: string) => name.toLowerCase().includes(q);
  return FAMILIES.flatMap(({ page, demos, collection }) => {
    const match = matches(page.title) ? page : demos.find((demo) => matches(demo.title) || demo.aliases?.some(matches));
    if (match) return [{ page: match, collection }];
    return matches(collection) || demos.some((demo) => matches(demo.group)) ? [{ page, collection }] : [];
  });
}
