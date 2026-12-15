import { sidebarSearch } from '@reazndev/ruby-ui/navigation';
import { PAGES, PAGE_GROUPS, SECTIONS, ShowcasePage } from './registry';

export type Section = keyof typeof SECTIONS;

/** Home gallery tabs: every section but Start. */
export type Collection = Exclude<Section, 'Start'>;
export const COLLECTIONS = (Object.keys(SECTIONS) as Section[]).filter((name): name is Collection => name !== 'Start');

export function sectionOf({ group }: ShowcasePage): Section {
  return (Object.keys(SECTIONS) as Section[]).find((name) => (SECTIONS[name] as readonly string[]).includes(group))!;
}

export const PAGE_BY_PATH = new Map(PAGES.map((page) => [page.path, page]));
const variants = new Set(PAGES.flatMap((page) => page.variants ?? []));

export const FAMILIES = PAGES.filter((page) => !variants.has(page.path))
  .map((page) => ({
    page: page.familyTitle ? { ...page, title: page.familyTitle } : page,
    demos: [page, ...(page.variants ?? []).map((path) => PAGE_BY_PATH.get(path)!)],
    collection: sectionOf(page),
  }))
  .sort((a, b) => PAGE_GROUPS.indexOf(a.page.group) - PAGE_GROUPS.indexOf(b.page.group));

export const FAMILY_BY_PATH = new Map(FAMILIES.flatMap((family) => family.demos.map((demo) => [demo.path, family] as const)));

/** Search every collection and link straight to the matching demo, once per family. */
export function catalogPages(query: string) {
  if (!query.trim()) return FAMILIES;
  const score = sidebarSearch(query);
  return FAMILIES.map(({ page, demos, collection }) => {
    const candidates = page === demos[0] ? demos : [page, ...demos];
    return candidates
      .map((demo) => ({ page: demo, collection, score: score(demo.title, demo.aliases, [collection, demo.group]) }))
      .reduce((best, next) => next.score > best.score ? next : best);
  }).filter((match) => match.score > 0).sort((a, b) => b.score - a.score);
}

/** Every page for the sidebar, variants included, so nothing is reachable only through search. */
export function sidebarPages(query: string) {
  const all = PAGES.map((page) => ({ page, collection: sectionOf(page) }));
  if (!query.trim()) return all;
  const score = sidebarSearch(query);
  return all.map((item) => ({ ...item, score: score(item.page.title, item.page.aliases, [item.collection, item.page.group]) }))
    .filter((item) => item.score > 0).sort((a, b) => b.score - a.score);
}
