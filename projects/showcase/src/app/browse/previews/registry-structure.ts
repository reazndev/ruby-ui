import { PreviewEntry } from '../preview';

const overlay = () => import('./structure-overlay-previews');
const nav = () => import('./structure-nav-previews');
const list = () => import('./structure-list-previews');
const data = () => import('./structure-data-previews');

/** Live previews added in the second round for the structure page groups. One line per page path. */
export const STRUCTURE_PREVIEWS: Record<string, PreviewEntry> = {
  'ovl-popover': { load: () => overlay().then((m) => m.PopoverPreview) },
  'ovl-context-menu': { load: () => overlay().then((m) => m.ContextMenuPreview), size: 'wide' },
  'ovl-hover-card': { load: () => overlay().then((m) => m.HoverCardPreview) },
  'ovl-dialog': { load: () => overlay().then((m) => m.DialogPreview) },
  'ovl-alert-dialog': { load: () => overlay().then((m) => m.AlertDialogPreview) },
  'ovl-drawer': { load: () => overlay().then((m) => m.DrawerPreview) },
  'nav-menu': { load: () => nav().then((m) => m.NavMenuPreview), size: 'wide' },
  'nav-sidebar': { load: () => nav().then((m) => m.SidebarPreview), size: 'wide' },
  'nav-top-bar': { load: () => nav().then((m) => m.TopBarPreview) },
  'nav-breadcrumbs': { load: () => nav().then((m) => m.BreadcrumbsPreview), size: 'wide' },
  'nav-pagination': { load: () => nav().then((m) => m.PaginationPreview) },
  'nav-stepper': { load: () => nav().then((m) => m.StepperPreview) },
  'nav-tab-bar': { load: () => nav().then((m) => m.TabBarPreview) },
  'nav-toc': { load: () => nav().then((m) => m.TocPreview) },
  'disp-collapsible': { load: () => list().then((m) => m.CollapsiblePreview) },
  'disp-list': { load: () => list().then((m) => m.ListPreview) },
  'disp-description-list': { load: () => list().then((m) => m.DescriptionListPreview) },
  'sig-accordion': { load: () => list().then((m) => m.SplitAccordionPreview) },
  'data-selectable-list': { load: () => list().then((m) => m.SelectableListPreview) },
  'data-virtual-list': { load: () => list().then((m) => m.VirtualListPreview) },
  'data-tree': { load: () => list().then((m) => m.TreePreview) },
  'data-sortable-list': { load: () => list().then((m) => m.SortableListPreview) },
  'sig-roster': { load: () => data().then((m) => m.RosterPreview), size: 'wide' },
  'disp-badge': { load: () => data().then((m) => m.BadgePreview) },
  'disp-chip': { load: () => data().then((m) => m.ChipPreview) },
  'disp-stat': { load: () => data().then((m) => m.StatPreview) },
  'disp-meter': { load: () => data().then((m) => m.MeterPreview) },
  'disp-meta': { load: () => data().then((m) => m.MetaPreview) },
  'data-table': { load: () => data().then((m) => m.TablePreview), size: 'wide' },
  'data-code': { load: () => data().then((m) => m.CodePreview), size: 'wide' },
  'data-diff': { load: () => data().then((m) => m.DiffPreview), size: 'wide' },
  'data-timeline': { load: () => data().then((m) => m.TimelinePreview) },
  'data-sparkline': { load: () => data().then((m) => m.SparklinePreview) },
};
