import { type PreviewEntry } from '@showcase/browse/preview';

const overlay = () => import('./structure-overlay-previews');
const nav = () => import('./structure-nav-previews');
const list = () => import('./structure-list-previews');
const data = () => import('./structure-data-previews');

/** Live previews added in the second round for the structure page groups. One line per page path. */
export const STRUCTURE_PREVIEWS: Record<string, PreviewEntry> = {
  'popover': { load: () => overlay().then((m) => m.PopoverPreview) },
  'context-menu': { load: () => overlay().then((m) => m.ContextMenuPreview) },
  'hover-card': { load: () => overlay().then((m) => m.HoverCardPreview) },
  'dialog': { load: () => overlay().then((m) => m.DialogPreview) },
  'drawer': { load: () => overlay().then((m) => m.DrawerPreview) },
  'navigation-menu': { load: () => nav().then((m) => m.NavMenuPreview) },
  'sidebar': { load: () => nav().then((m) => m.SidebarPreview) },
  'breadcrumbs': { load: () => nav().then((m) => m.BreadcrumbsPreview) },
  'pagination': { load: () => nav().then((m) => m.PaginationPreview) },
  'stepper': { load: () => nav().then((m) => m.StepperPreview) },
  'step-track': { load: () => nav().then((m) => m.StepTrackPreview) },
  'table-of-contents': { load: () => nav().then((m) => m.TocPreview) },
  'collapsible': { load: () => list().then((m) => m.CollapsiblePreview) },
  'list': { load: () => list().then((m) => m.ListPreview) },
  'description-list': { load: () => list().then((m) => m.DescriptionListPreview) },
  'selectable-list': { load: () => list().then((m) => m.SelectableListPreview) },
  'virtual-list': { load: () => list().then((m) => m.VirtualListPreview) },
  'tree': { load: () => list().then((m) => m.TreePreview) },
  'sortable-list': { load: () => list().then((m) => m.SortableListPreview) },
  'hover-roster': { load: () => data().then((m) => m.RosterPreview) },
  'badge': { load: () => data().then((m) => m.BadgePreview) },
  'chip': { load: () => data().then((m) => m.ChipPreview) },
  'stat-card': { load: () => data().then((m) => m.StatPreview) },
  'meter': { load: () => data().then((m) => m.MeterPreview) },
  'table': { load: () => data().then((m) => m.TablePreview) },
  'code-block': { load: () => data().then((m) => m.CodePreview) },
  'diff-view': { load: () => data().then((m) => m.DiffPreview) },
  'timeline': { load: () => data().then((m) => m.TimelinePreview) },
  'sparkline': { load: () => data().then((m) => m.SparklinePreview) },
};
