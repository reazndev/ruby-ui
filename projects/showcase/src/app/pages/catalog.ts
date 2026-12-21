import {
  rubyBell,
  rubyBlocks,
  rubyChartColumn,
  rubyCompass,
  rubyGrid3x3,
  type RubyIconData,
  rubyImage,
  rubyLayers,
  rubyLayoutDashboard,
  rubyListChecks,
  rubyListCollapse,
  rubyMousePointerClick,
  rubyPuzzle,
  rubySparkles,
  rubyTable,
  rubyTextCursorInput,
  rubyWandSparkles,
} from '@reazndev/ruby-ui/icons';
import { sidebarSearch } from '@reazndev/ruby-ui/sidebar';

import { PAGE_GROUPS, PAGES, type ShowcasePage } from './registry';

export const COLLECTIONS = ['Core', 'Showpieces', 'Experimental'] as const;
export type Collection = (typeof COLLECTIONS)[number];

type PageGroup = ShowcasePage['group'];

/** Icons for the categories that fold in the sidebar. The section's own group stays a flat list. */
const CATEGORY_ICONS: Partial<Record<PageGroup, RubyIconData>> = {
  Actions: rubyMousePointerClick,
  'Form controls': rubyTextCursorInput,
  Pickers: rubyListChecks,
  Overlays: rubyLayers,
  Navigation: rubyCompass,
  'Disclosure and lists': rubyListCollapse,
  'Data display': rubyTable,
  Charts: rubyChartColumn,
  Layout: rubyLayoutDashboard,
  Feedback: rubyBell,
  Media: rubyImage,
  AI: rubySparkles,
  Patterns: rubyPuzzle,
  Blocks: rubyBlocks,
  Effects: rubyWandSparkles,
  'Pixel effects': rubyGrid3x3,
};

export type SidebarEntry =
  | { kind: 'page'; page: ShowcasePage; icon?: RubyIconData }
  | { kind: 'category'; name: PageGroup; icon?: RubyIconData; pages: ShowcasePage[] };

/**
 * A section's pages as sidebar rows: pages of the section's own group stay a plain list on top.
 * Every other category follows in order with its icon, folding its pages under one row, or, with
 * a single page, as a direct link.
 */
export function sectionEntries(section: string, pages: readonly ShowcasePage[]): SidebarEntry[] {
  const pagesOf = (group: PageGroup) => pages.filter((page) => page.group === group);
  return [
    ...pages
      .filter((page) => page.group === section)
      .map((page): SidebarEntry => ({ kind: 'page', page })),
    ...[...new Set(pages.map((page) => page.group))]
      .filter((group) => group !== section)
      .map((name): SidebarEntry => {
        const grouped = pagesOf(name);
        const icon = CATEGORY_ICONS[name];
        return grouped.length === 1
          ? { kind: 'page', page: grouped[0], icon }
          : { kind: 'category', name, icon, pages: grouped };
      }),
  ];
}

function collectionOf({ group }: ShowcasePage) {
  switch (group) {
    case 'Start':
    case 'Foundations':
    case 'Showpieces':
    case 'Experimental':
      return group;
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
