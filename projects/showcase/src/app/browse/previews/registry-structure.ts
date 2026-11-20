import { PreviewEntry } from '../preview';

const overlay = () => import('./structure-overlay-previews');
const nav = () => import('./structure-nav-previews');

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
};
