import { type Type } from '@angular/core';
import { type Routes } from '@angular/router';

import { FX_VIEW_TRANSITIONS_ROUTES } from './fx-view-transitions/routes';

export interface ShowcasePage {
  /** URL path, kebab-case, unique. */
  path: string;
  title: string;
  hidden?: boolean;
  aliases?: string[];
  /** Other demos that share this catalog entry, in switcher order. */
  variants?: string[];
  familyTitle?: string;
  group: (typeof PAGE_GROUPS)[number];
  load: () => Promise<Type<unknown>>;
  /** Child routes, for pages that demo routing. */
  children?: Routes;
}

export const PAGE_GROUPS = [
  'Start',
  'Foundations',
  'Actions',
  'Form controls',
  'Pickers',
  'Overlays',
  'Navigation',
  'Disclosure and lists',
  'Data display',
  'Charts',
  'Layout',
  'Feedback',
  'Media',
  'AI',
  'Patterns',
  'Effects',
  'Pixel effects',
  'Experimental',
  'Showpieces',
  'Blocks',
] as const;

/**
 * Every showcase page. Each page lives in its own folder under pages/ and exports one standalone
 * component. Add one line per page; re-read this file right before editing it, other agents
 * append here too.
 */
export const PAGES: ShowcasePage[] = [
  {
    path: '',
    title: 'Home',
    group: 'Start',
    load: () => import('./home/home-page').then((m) => m.HomePage),
  },
  {
    path: 'installation',
    aliases: ['shadcn'],
    title: 'Installation',
    group: 'Start',
    load: () => import('./installation/installation-page').then((m) => m.InstallationPage),
  },
  {
    path: 'changelog',
    title: 'Changelog',
    group: 'Start',
    load: () => import('./changelog/changelog-page').then((m) => m.ChangelogPage),
  },
  {
    path: 'colors',
    title: 'Colors',
    group: 'Foundations',
    load: () => import('./colors/colors-page').then((m) => m.ColorsPage),
  },
  {
    path: 'layers',
    title: 'Layers',
    group: 'Foundations',
    load: () => import('./layers/layers-page').then((m) => m.LayersPage),
  },
  {
    path: 'interactions',
    title: 'Interactions',
    group: 'Foundations',
    load: () => import('./interactions/interactions-page').then((m) => m.InteractionsPage),
  },
  {
    path: 'sliding-indicator',
    title: 'Sliding indicator',
    group: 'Foundations',
    load: () =>
      import('./sliding-indicator/sliding-indicator-page').then((m) => m.SlidingIndicatorPage),
  },
  {
    path: 'fuse',
    title: 'Fuse',
    group: 'Foundations',
    load: () => import('./fuse/fuse-page').then((m) => m.FusePage),
  },
  {
    path: 'motion',
    title: 'Motion',
    group: 'Foundations',
    load: () => import('./motion/motion-page').then((m) => m.MotionPage),
  },
  {
    path: 'icons',
    title: 'Icons',
    group: 'Foundations',
    load: () => import('./icons/icons-page').then((m) => m.IconsPage),
  },
  // The tools for writing your own components, one entry so the everyday foundations come first.
  {
    path: 'shape',
    variants: ['fuse', 'sliding-indicator', 'interactions', 'services'],
    title: 'Shape',
    familyTitle: 'Build your own',
    aliases: ['custom component', 'extend', 'primitives'],
    group: 'Foundations',
    load: () => import('./shape/shape-page').then((m) => m.ShapePage),
  },
  {
    path: 'sliding-number',
    title: 'Sliding number',
    group: 'Effects',
    load: () =>
      import('./fx-sliding-number/fx-sliding-number-page').then((m) => m.FxSlidingNumberPage),
  },
  {
    path: 'animate-height',
    title: 'Animate height',
    group: 'Effects',
    load: () =>
      import('./fx-animate-height/fx-animate-height-page').then((m) => m.FxAnimateHeightPage),
  },
  {
    path: 'content-swap',
    title: 'Content swap',
    group: 'Effects',
    load: () => import('./fx-content-swap/fx-content-swap-page').then((m) => m.FxContentSwapPage),
  },
  {
    path: 'text-loop',
    variants: ['text-shimmer', 'text-scramble'],
    title: 'Text loop',
    familyTitle: 'Text effects',
    group: 'Effects',
    load: () => import('./fx-text-loop/fx-text-loop-page').then((m) => m.FxTextLoopPage),
  },
  {
    path: 'text-shimmer',
    title: 'Text shimmer',
    group: 'Effects',
    load: () => import('./fx-text-shimmer/fx-text-shimmer-page').then((m) => m.FxTextShimmerPage),
  },
  {
    path: 'in-view',
    title: 'In view and stagger',
    group: 'Effects',
    load: () => import('./fx-in-view/fx-in-view-page').then((m) => m.FxInViewPage),
  },
  {
    path: 'layout-transition',
    title: 'Layout transition',
    group: 'Effects',
    load: () => import('./fx-layout/fx-layout-page').then((m) => m.FxLayoutPage),
  },
  {
    path: 'view-transitions',
    title: 'View transitions',
    group: 'Effects',
    load: () =>
      import('./fx-view-transitions/fx-view-transitions-page').then((m) => m.FxViewTransitionsPage),
    children: FX_VIEW_TRANSITIONS_ROUTES,
  },
  {
    path: 'button',
    variants: [
      'icon-button',
      'copy-button',
      'hold-button',
      'floating-action-button',
      'button-group',
      'split-button',
    ],
    title: 'Button',
    group: 'Actions',
    load: () => import('./act-button/act-button-page').then((m) => m.ActButtonPage),
  },
  {
    path: 'text-scramble',
    title: 'Text scramble and reveal',
    group: 'Effects',
    load: () =>
      import('./fx-text-scramble/fx-text-scramble-page').then((m) => m.FxTextScramblePage),
  },
  {
    path: 'spotlight',
    title: 'Spotlight',
    group: 'Effects',
    load: () => import('./fx-pointer/fx-pointer-page').then((m) => m.FxPointerPage),
  },
  {
    path: 'progressive-blur',
    title: 'Progressive blur',
    group: 'Effects',
    load: () =>
      import('./fx-progressive-blur/fx-progressive-blur-page').then((m) => m.FxProgressiveBlurPage),
  },
  {
    path: 'dither',
    title: 'Dither',
    group: 'Pixel effects',
    load: () => import('./pixel-dither/pixel-dither-page').then((m) => m.PixelDitherPage),
  },
  {
    path: 'ascii',
    variants: ['ascii-art', 'living-ascii'],
    title: 'ASCII',
    group: 'Pixel effects',
    load: () => import('./pixel-ascii/pixel-ascii-page').then((m) => m.PixelAsciiPage),
  },
  {
    path: 'ascii-art',
    title: 'ASCII art',
    group: 'Pixel effects',
    load: () => import('./pixel-ascii-art/pixel-ascii-art-page').then((m) => m.PixelAsciiArtPage),
  },
  {
    path: 'living-ascii',
    title: 'Living ASCII',
    group: 'Pixel effects',
    load: () =>
      import('./pixel-living-ascii/pixel-living-ascii-page').then((m) => m.PixelLivingAsciiPage),
  },
  {
    path: 'shaders',
    title: 'Shaders',
    group: 'Pixel effects',
    load: () => import('./pixel-shader/pixel-shader-page').then((m) => m.PixelShaderPage),
  },
  {
    path: 'gradient',
    title: 'Gradient',
    group: 'Pixel effects',
    load: () => import('./pixel-gradient/pixel-gradient-page').then((m) => m.PixelGradientPage),
  },
  {
    path: 'smooth-caret',
    title: 'Smooth caret',
    group: 'Experimental',
    load: () => import('./sig-caret/sig-caret-page').then((m) => m.SigCaretPage),
  },
  {
    path: 'checkbox',
    title: 'Checkbox',
    group: 'Form controls',
    load: () => import('./choice-checkbox/choice-checkbox-page').then((m) => m.ChoiceCheckboxPage),
  },
  {
    path: 'switch',
    title: 'Switch',
    group: 'Form controls',
    load: () => import('./choice-switch/choice-switch-page').then((m) => m.ChoiceSwitchPage),
  },
  {
    path: 'segmented-control',
    title: 'Segmented control',
    group: 'Form controls',
    load: () =>
      import('./choice-segmented/choice-segmented-page').then((m) => m.ChoiceSegmentedPage),
  },
  {
    path: 'toggle-group',
    variants: ['segmented-control', 'toggle-button'],
    title: 'Toggle group',
    group: 'Form controls',
    load: () =>
      import('./choice-toggle-group/choice-toggle-group-page').then((m) => m.ChoiceToggleGroupPage),
  },
  {
    path: 'radio-group',
    title: 'Radio group',
    group: 'Form controls',
    load: () => import('./choice-radio/choice-radio-page').then((m) => m.ChoiceRadioPage),
  },
  {
    path: 'slider',
    title: 'Slider',
    group: 'Form controls',
    load: () => import('./choice-slider/choice-slider-page').then((m) => m.ChoiceSliderPage),
  },
  {
    path: 'rating',
    title: 'Rating',
    group: 'Form controls',
    load: () => import('./choice-rating/choice-rating-page').then((m) => m.ChoiceRatingPage),
  },
  {
    path: 'tabs',
    title: 'Tabs',
    aliases: ['Joined tabs'],
    group: 'Navigation',
    load: () => import('./nav-tabs/nav-tabs-page').then((m) => m.NavTabsPage),
  },
  {
    path: 'icon-button',
    title: 'Icon button',
    group: 'Actions',
    load: () => import('./act-icon-button/act-icon-button-page').then((m) => m.ActIconButtonPage),
  },
  {
    path: 'navigation-menu',
    title: 'Navigation menu',
    group: 'Navigation',
    load: () => import('./nav-menu/nav-menu-page').then((m) => m.NavMenuPage),
  },
  {
    path: 'button-group',
    title: 'Button group',
    group: 'Actions',
    load: () =>
      import('./act-button-group/act-button-group-page').then((m) => m.ActButtonGroupPage),
  },
  {
    path: 'split-button',
    title: 'Split button',
    group: 'Actions',
    load: () =>
      import('./act-split-button/act-split-button-page').then((m) => m.ActSplitButtonPage),
  },
  {
    path: 'toggle-button',
    title: 'Toggle button',
    group: 'Actions',
    load: () =>
      import('./act-toggle-button/act-toggle-button-page').then((m) => m.ActToggleButtonPage),
  },
  {
    path: 'copy-button',
    title: 'Copy button',
    group: 'Actions',
    load: () => import('./act-copy-button/act-copy-button-page').then((m) => m.ActCopyButtonPage),
  },
  {
    path: 'link',
    title: 'Link',
    group: 'Actions',
    load: () => import('./act-link/act-link-page').then((m) => m.ActLinkPage),
  },
  {
    path: 'toast',
    aliases: ['Sonner'],
    title: 'Toast',
    group: 'Feedback',
    load: () => import('./fb-toast/fb-toast-page').then((m) => m.FbToastPage),
  },
  {
    path: 'spinner',
    title: 'Spinner',
    group: 'Feedback',
    load: () => import('./fb-spinner/fb-spinner-page').then((m) => m.FbSpinnerPage),
  },
  {
    path: 'banner',
    title: 'Banner',
    group: 'Feedback',
    load: () => import('./fb-banner/fb-banner-page').then((m) => m.FbBannerPage),
  },
  {
    path: 'inline-alert',
    variants: ['banner'],
    title: 'Inline alert',
    group: 'Feedback',
    load: () => import('./fb-alert/fb-alert-page').then((m) => m.FbAlertPage),
  },
  {
    path: 'skeleton',
    title: 'Skeleton',
    group: 'Feedback',
    load: () => import('./fb-skeleton/fb-skeleton-page').then((m) => m.FbSkeletonPage),
  },
  {
    path: 'status-dot',
    title: 'Status dot',
    group: 'Feedback',
    load: () => import('./fb-status-dot/fb-status-dot-page').then((m) => m.FbStatusDotPage),
  },
  {
    path: 'empty-state',
    title: 'Empty state',
    aliases: ['Error state', 'Not found', '404'],
    group: 'Feedback',
    load: () => import('./fb-empty-state/fb-empty-state-page').then((m) => m.FbEmptyStatePage),
  },
  {
    path: 'popover',
    title: 'Popover',
    group: 'Overlays',
    load: () => import('./ovl-popover/ovl-popover-page').then((m) => m.OvlPopoverPage),
  },
  {
    path: 'toolbar',
    aliases: ['Action bar'],
    title: 'Toolbar',
    group: 'Actions',
    load: () => import('./act-toolbar/act-toolbar-page').then((m) => m.ActToolbarPage),
  },
  {
    path: 'hold-button',
    title: 'Hold to confirm',
    group: 'Actions',
    load: () => import('./act-hold-button/act-hold-button-page').then((m) => m.ActHoldButtonPage),
  },
  {
    path: 'floating-action-button',
    title: 'Floating action button',
    group: 'Actions',
    load: () => import('./act-fab/act-fab-page').then((m) => m.ActFabPage),
  },
  {
    path: 'tooltip',
    title: 'Tooltip',
    group: 'Overlays',
    load: () => import('./ovl-tooltip/ovl-tooltip-page').then((m) => m.OvlTooltipPage),
  },
  {
    path: 'menu',
    variants: ['context-menu'],
    title: 'Menu',
    group: 'Overlays',
    load: () => import('./ovl-menu/ovl-menu-page').then((m) => m.OvlMenuPage),
  },
  {
    path: 'context-menu',
    title: 'Context menu',
    group: 'Overlays',
    load: () =>
      import('./ovl-context-menu/ovl-context-menu-page').then((m) => m.OvlContextMenuPage),
  },
  {
    path: 'dialog',
    title: 'Dialog',
    aliases: ['Alert dialog'],
    group: 'Overlays',
    load: () => import('./ovl-dialog/ovl-dialog-page').then((m) => m.OvlDialogPage),
  },
  {
    path: 'drawer',
    title: 'Drawer',
    group: 'Overlays',
    load: () => import('./ovl-drawer/ovl-drawer-page').then((m) => m.OvlDrawerPage),
  },
  {
    path: 'hover-card',
    title: 'Hover card',
    group: 'Overlays',
    load: () => import('./ovl-hover-card/ovl-hover-card-page').then((m) => m.OvlHoverCardPage),
  },
  {
    path: 'sidebar',
    title: 'Sidebar',
    group: 'Navigation',
    load: () => import('./nav-sidebar/nav-sidebar-page').then((m) => m.NavSidebarPage),
  },
  {
    path: 'gallery',
    variants: ['hover-expand-gallery'],
    title: 'Expand gallery',
    group: 'Experimental',
    load: () => import('./sig-gallery/sig-gallery-page').then((m) => m.SigGalleryPage),
  },
  {
    path: 'form-field',
    variants: ['fieldset'],
    title: 'Form field',
    group: 'Form controls',
    load: () =>
      import('./field-form-field/field-form-field-page').then((m) => m.FieldFormFieldPage),
  },
  {
    path: 'input',
    variants: ['textarea', 'search-field', 'password-field', 'autocomplete'],
    title: 'Text input',
    group: 'Form controls',
    load: () => import('./field-input/field-input-page').then((m) => m.FieldInputPage),
  },
  {
    path: 'textarea',
    title: 'Textarea',
    group: 'Form controls',
    load: () => import('./field-textarea/field-textarea-page').then((m) => m.FieldTextareaPage),
  },
  {
    path: 'search-field',
    title: 'Search field',
    group: 'Form controls',
    load: () => import('./field-search/field-search-page').then((m) => m.FieldSearchPage),
  },
  {
    path: 'password-field',
    title: 'Password field',
    group: 'Form controls',
    load: () => import('./field-password/field-password-page').then((m) => m.FieldPasswordPage),
  },
  {
    path: 'number-field',
    variants: ['currency-conversion'],
    title: 'Number field',
    group: 'Form controls',
    load: () => import('./field-number/field-number-page').then((m) => m.FieldNumberPage),
  },
  {
    path: 'otp-input',
    title: 'OTP input',
    group: 'Form controls',
    load: () => import('./field-otp/field-otp-page').then((m) => m.FieldOtpPage),
  },
  {
    path: 'file-upload',
    title: 'File upload',
    group: 'Form controls',
    load: () => import('./field-upload/field-upload-page').then((m) => m.FieldUploadPage),
  },
  {
    path: 'fieldset',
    title: 'Fieldset',
    group: 'Form controls',
    load: () => import('./field-fieldset/field-fieldset-page').then((m) => m.FieldFieldsetPage),
  },
  {
    path: 'kbd',
    title: 'Kbd',
    group: 'Form controls',
    load: () => import('./field-kbd/field-kbd-page').then((m) => m.FieldKbdPage),
  },
  {
    path: 'card',
    variants: ['stat-card'],
    title: 'Card',
    aliases: ['Notch card', 'Metadata'],
    group: 'Layout',
    load: () => import('./lay-card/lay-card-page').then((m) => m.LayCardPage),
  },
  {
    path: 'surface',
    title: 'Surface and well',
    group: 'Layout',
    load: () => import('./lay-surface/lay-surface-page').then((m) => m.LaySurfacePage),
  },
  {
    path: 'stack',
    title: 'Stack, cluster, grid',
    aliases: ['Bento'],
    group: 'Layout',
    load: () => import('./lay-stack/lay-stack-page').then((m) => m.LayStackPage),
  },
  {
    path: 'separator',
    title: 'Separator',
    group: 'Layout',
    load: () => import('./lay-separator/lay-separator-page').then((m) => m.LaySeparatorPage),
  },
  {
    path: 'scroll-area',
    title: 'Scroll area',
    group: 'Layout',
    load: () => import('./lay-scroll-area/lay-scroll-area-page').then((m) => m.LayScrollAreaPage),
  },
  {
    path: 'aspect-frame',
    title: 'Aspect frame',
    group: 'Layout',
    load: () =>
      import('./lay-aspect-frame/lay-aspect-frame-page').then((m) => m.LayAspectFramePage),
  },
  {
    path: 'section',
    variants: ['separator'],
    title: 'Section',
    group: 'Layout',
    load: () => import('./lay-section/lay-section-page').then((m) => m.LaySectionPage),
  },
  {
    path: 'collapsible',
    title: 'Collapsible',
    group: 'Disclosure and lists',
    load: () =>
      import('./disp-collapsible/disp-collapsible-page').then((m) => m.DispCollapsiblePage),
  },
  {
    path: 'accordion',
    variants: ['collapsible'],
    title: 'Accordion',
    group: 'Disclosure and lists',
    load: () => import('./disp-accordion/disp-accordion-page').then((m) => m.DispAccordionPage),
  },
  {
    path: 'list',
    variants: ['sortable-list', 'virtual-list'],
    title: 'List',
    group: 'Disclosure and lists',
    load: () => import('./disp-list/disp-list-page').then((m) => m.DispListPage),
  },
  {
    path: 'description-list',
    title: 'Description list',
    group: 'Disclosure and lists',
    load: () =>
      import('./disp-description-list/disp-description-list-page').then(
        (m) => m.DispDescriptionListPage,
      ),
  },
  {
    path: 'badge',
    variants: ['status-dot'],
    title: 'Badge',
    group: 'Data display',
    load: () => import('./disp-badge/disp-badge-page').then((m) => m.DispBadgePage),
  },
  {
    path: 'chip',
    title: 'Chip',
    group: 'Data display',
    load: () => import('./disp-chip/disp-chip-page').then((m) => m.DispChipPage),
  },
  {
    path: 'avatar',
    title: 'Avatar',
    group: 'Data display',
    load: () => import('./disp-avatar/disp-avatar-page').then((m) => m.DispAvatarPage),
  },
  {
    path: 'stat-card',
    title: 'Stat card',
    group: 'Data display',
    load: () => import('./disp-stat/disp-stat-page').then((m) => m.DispStatPage),
  },
  {
    path: 'progress',
    variants: ['meter'],
    title: 'Progress',
    group: 'Data display',
    load: () => import('./disp-progress/disp-progress-page').then((m) => m.DispProgressPage),
  },
  {
    path: 'meter',
    title: 'Meter',
    group: 'Data display',
    load: () => import('./disp-meter/disp-meter-page').then((m) => m.DispMeterPage),
  },
  {
    path: 'relative-time',
    title: 'Relative time',
    group: 'Data display',
    load: () =>
      import('./data-relative-time/data-relative-time-page').then((m) => m.DataRelativeTimePage),
  },
  {
    path: 'listbox',
    variants: ['selectable-list'],
    title: 'Listbox',
    group: 'Pickers',
    load: () => import('./pick-listbox/pick-listbox-page').then((m) => m.PickListboxPage),
  },
  {
    path: 'select',
    variants: ['combobox', 'multi-select'],
    title: 'Select',
    group: 'Pickers',
    load: () => import('./pick-select/pick-select-page').then((m) => m.PickSelectPage),
  },
  {
    path: 'currency-conversion',
    title: 'Currency conversion',
    aliases: ['Amount field'],
    group: 'Form controls',
    load: () => import('./sig-amount/sig-amount-page').then((m) => m.SigAmountPage),
  },
  {
    path: 'table',
    title: 'Table',
    group: 'Data display',
    load: () => import('./data-table/data-table-page').then((m) => m.DataTablePage),
  },
  {
    path: 'code-block',
    variants: ['diff-view'],
    title: 'Code block',
    group: 'Data display',
    load: () => import('./data-code/data-code-page').then((m) => m.DataCodePage),
  },
  {
    path: 'diff-view',
    title: 'Diff view',
    group: 'Data display',
    load: () => import('./data-diff/data-diff-page').then((m) => m.DataDiffPage),
  },
  {
    path: 'player',
    title: 'Slide-out player',
    group: 'Experimental',
    load: () => import('./sig-player/sig-player-page').then((m) => m.SigPlayerPage),
  },
  {
    path: 'autocomplete',
    title: 'Autocomplete',
    aliases: ['Free text suggestions'],
    group: 'Form controls',
    load: () =>
      import('./pick-autocomplete/pick-autocomplete-page').then((m) => m.PickAutocompletePage),
  },
  {
    path: 'combobox',
    title: 'Combobox',
    group: 'Pickers',
    load: () => import('./pick-combobox/pick-combobox-page').then((m) => m.PickComboboxPage),
  },
  {
    path: 'multi-select',
    title: 'Multi-select',
    group: 'Pickers',
    load: () =>
      import('./pick-multi-select/pick-multi-select-page').then((m) => m.PickMultiSelectPage),
  },
  {
    path: 'breadcrumbs',
    title: 'Breadcrumbs',
    group: 'Navigation',
    load: () => import('./nav-breadcrumbs/nav-breadcrumbs-page').then((m) => m.NavBreadcrumbsPage),
  },
  {
    path: 'pagination',
    title: 'Pagination',
    group: 'Navigation',
    load: () => import('./nav-pagination/nav-pagination-page').then((m) => m.NavPaginationPage),
  },
  {
    path: 'stepper',
    title: 'Stepper',
    group: 'Navigation',
    load: () => import('./nav-stepper/nav-stepper-page').then((m) => m.NavStepperPage),
  },
  {
    path: 'step-track',
    title: 'Step track',
    group: 'Navigation',
    load: () => import('./nav-step-track/nav-step-track-page').then((m) => m.NavStepTrackPage),
  },
  {
    path: 'table-of-contents',
    title: 'Table of contents',
    group: 'Navigation',
    load: () => import('./nav-toc/nav-toc-page').then((m) => m.NavTocPage),
  },
  {
    path: 'selectable-list',
    title: 'Custom rows',
    group: 'Pickers',
    load: () =>
      import('./data-selectable-list/data-selectable-list-page').then(
        (m) => m.DataSelectableListPage,
      ),
  },
  {
    path: 'virtual-list',
    title: 'Virtual list',
    group: 'Disclosure and lists',
    load: () =>
      import('./data-virtual-list/data-virtual-list-page').then((m) => m.DataVirtualListPage),
  },
  {
    path: 'tree',
    title: 'Tree',
    group: 'Disclosure and lists',
    load: () => import('./data-tree/data-tree-page').then((m) => m.DataTreePage),
  },
  {
    path: 'sortable-list',
    title: 'Sortable list',
    group: 'Disclosure and lists',
    load: () =>
      import('./data-sortable-list/data-sortable-list-page').then((m) => m.DataSortableListPage),
  },
  {
    path: 'timeline',
    title: 'Timeline',
    group: 'Data display',
    load: () => import('./data-timeline/data-timeline-page').then((m) => m.DataTimelinePage),
  },
  {
    path: 'sparkline',
    title: 'Sparkline',
    group: 'Data display',
    load: () => import('./data-sparkline/data-sparkline-page').then((m) => m.DataSparklinePage),
  },
  {
    path: 'calendar',
    title: 'Calendar',
    group: 'Pickers',
    load: () => import('./pick-calendar/pick-calendar-page').then((m) => m.PickCalendarPage),
  },
  {
    path: 'command-menu',
    title: 'Command menu',
    group: 'Patterns',
    load: () =>
      import('./pat-command-menu/pat-command-menu-page').then((m) => m.PatCommandMenuPage),
  },
  {
    path: 'date-picker',
    variants: ['date-range-picker'],
    title: 'Date picker',
    group: 'Pickers',
    load: () =>
      import('./pick-date-picker/pick-date-picker-page').then((m) => m.PickDatePickerPage),
  },
  {
    path: 'date-range-picker',
    title: 'Date range picker',
    group: 'Pickers',
    load: () => import('./pick-date-range/pick-date-range-page').then((m) => m.PickDateRangePage),
  },
  {
    path: 'time-field',
    title: 'Time field',
    group: 'Pickers',
    load: () => import('./pick-time-field/pick-time-field-page').then((m) => m.PickTimeFieldPage),
  },
  {
    path: 'prompt-composer',
    title: 'Prompt composer',
    group: 'AI',
    load: () => import('./ai-composer/ai-composer-page').then((m) => m.AiComposerPage),
  },
  {
    path: 'message',
    title: 'Message and thread',
    group: 'AI',
    load: () => import('./ai-message/ai-message-page').then((m) => m.AiMessagePage),
  },
  {
    path: 'streaming-text',
    title: 'Streaming text',
    group: 'AI',
    load: () => import('./ai-streaming/ai-streaming-page').then((m) => m.AiStreamingPage),
  },
  {
    path: 'reasoning',
    title: 'Reasoning and tools',
    group: 'AI',
    load: () => import('./ai-reasoning/ai-reasoning-page').then((m) => m.AiReasoningPage),
  },
  {
    path: 'suggestions',
    title: 'Suggestions',
    group: 'AI',
    load: () => import('./ai-suggestions/ai-suggestions-page').then((m) => m.AiSuggestionsPage),
  },
  {
    path: 'color-picker',
    title: 'Color picker',
    group: 'Pickers',
    load: () => import('./pick-color/pick-color-page').then((m) => m.PickColorPage),
  },
  {
    path: 'image',
    variants: ['lightbox'],
    title: 'Image',
    group: 'Media',
    load: () => import('./media-image/media-image-page').then((m) => m.MediaImagePage),
  },
  {
    path: 'carousel',
    title: 'Carousel',
    group: 'Media',
    load: () => import('./media-carousel/media-carousel-page').then((m) => m.MediaCarouselPage),
  },
  {
    path: 'lightbox',
    title: 'Lightbox',
    group: 'Media',
    load: () => import('./media-lightbox/media-lightbox-page').then((m) => m.MediaLightboxPage),
  },
  {
    path: 'compare-slider',
    title: 'Compare slider',
    group: 'Media',
    load: () => import('./media-compare/media-compare-page').then((m) => m.MediaComparePage),
  },
  {
    path: 'marquee',
    title: 'Marquee',
    aliases: ['Logos and quotes', 'Logo strip'],
    group: 'Media',
    load: () => import('./media-marquee/media-marquee-page').then((m) => m.MediaMarqueePage),
  },
  {
    path: 'video-player',
    title: 'Video player',
    group: 'Media',
    load: () => import('./media-video/media-video-page').then((m) => m.MediaVideoPage),
  },
  {
    path: 'settings-section',
    title: 'Settings section',
    group: 'Patterns',
    load: () => import('./pat-settings/pat-settings-page').then((m) => m.PatSettingsPage),
  },
  {
    path: 'save-bar',
    title: 'Save bar',
    group: 'Patterns',
    load: () => import('./pat-save-bar/pat-save-bar-page').then((m) => m.PatSaveBarPage),
  },
  {
    path: 'theme-toggle',
    title: 'Theme toggle',
    group: 'Patterns',
    load: () =>
      import('./pat-theme-toggle/pat-theme-toggle-page').then((m) => m.PatThemeTogglePage),
  },
  {
    path: 'services',
    title: 'Services',
    group: 'Foundations',
    load: () => import('./ext-services/ext-services-page').then((m) => m.ExtServicesPage),
  },
  {
    path: 'tag-input',
    title: 'Tag input',
    group: 'Form controls',
    load: () => import('./ext-tag-input/ext-tag-input-page').then((m) => m.ExtTagInputPage),
  },
  {
    path: 'split-pane',
    title: 'Split pane',
    group: 'Layout',
    load: () => import('./ext-split-pane/ext-split-pane-page').then((m) => m.ExtSplitPanePage),
  },
  {
    path: 'cursor',
    hidden: true,
    title: 'Cursor',
    group: 'Experimental',
    load: () => import('./show2-cursor/show2-cursor-page').then((m) => m.Show2CursorPage),
  },
  {
    path: 'preloaders',
    hidden: true,
    title: 'Preloaders',
    group: 'Experimental',
    load: () =>
      import('./show2-preloaders/show2-preloaders-page').then((m) => m.Show2PreloadersPage),
  },
  {
    path: 'dock',
    title: 'Dock',
    group: 'Experimental',
    load: () => import('./show-dock/show-dock-page').then((m) => m.ShowDockPage),
  },
  {
    path: 'morphing-popover',
    variants: ['morphing-dialog'],
    title: 'Morphing popover',
    familyTitle: 'Morphing overlays',
    group: 'Experimental',
    load: () =>
      import('./show-morph-popover/show-morph-popover-page').then((m) => m.ShowMorphPopoverPage),
  },
  {
    path: 'morphing-dialog',
    title: 'Morphing dialog',
    group: 'Experimental',
    load: () =>
      import('./show-morph-dialog/show-morph-dialog-page').then((m) => m.ShowMorphDialogPage),
  },
  {
    path: 'auth',
    title: 'Sign in or sign up',
    aliases: ['Auth form', 'Signup', 'Login'],
    group: 'Showpieces',
    load: () => import('./pat-auth/pat-auth-page').then((m) => m.PatAuthPage),
  },
  {
    path: 'chat',
    variants: ['message', 'reasoning', 'streaming-text', 'suggestions'],
    title: 'Chat',
    group: 'Showpieces',
    load: () => import('./ai-chat/ai-chat-page').then((m) => m.AiChatPage),
  },
  {
    path: 'hover-roster',
    title: 'Hover roster',
    group: 'Showpieces',
    load: () => import('./sig-roster/sig-roster-page').then((m) => m.SigRosterPage),
  },
  {
    path: 'hover-expand-gallery',
    title: 'Hover expand gallery',
    aliases: ['ExpandOnHover', 'Photo strips'],
    group: 'Showpieces',
    load: () =>
      import('./sig-hover-expand-gallery/sig-hover-expand-gallery-page').then(
        (m) => m.SigHoverExpandGalleryPage,
      ),
  },
  {
    path: 'block-frame',
    title: 'Block frame',
    group: 'Blocks',
    load: () => import('./blk-block/blk-block-page').then((m) => m.BlkBlockPage),
  },
  {
    path: 'hero',
    title: 'Hero',
    group: 'Blocks',
    load: () => import('./blk-hero/blk-hero-page').then((m) => m.BlkHeroPage),
  },
  {
    path: 'project-grid',
    title: 'Project grid',
    group: 'Blocks',
    load: () => import('./blk-projects/blk-projects-page').then((m) => m.BlkProjectsPage),
  },
  {
    path: 'pricing',
    title: 'Pricing',
    group: 'Blocks',
    load: () => import('./blk-pricing/blk-pricing-page').then((m) => m.BlkPricingPage),
  },
  {
    path: 'call-to-action',
    title: 'Call to action',
    group: 'Blocks',
    load: () => import('./blk-cta/blk-cta-page').then((m) => m.BlkCtaPage),
  },
  {
    path: 'footer',
    title: 'Footer',
    group: 'Blocks',
    load: () => import('./blk-footer/blk-footer-page').then((m) => m.BlkFooterPage),
  },
  {
    path: 'line-chart',
    variants: ['area-chart', 'bar-chart', 'donut-chart', 'sparkline', 'chart-states'],
    title: 'Line chart',
    familyTitle: 'Charts',
    group: 'Charts',
    load: () => import('./chart-line/chart-line-page').then((m) => m.ChartLinePage),
  },
  {
    path: 'area-chart',
    title: 'Area chart',
    group: 'Charts',
    load: () => import('./chart-area/chart-area-page').then((m) => m.ChartAreaPage),
  },
  {
    path: 'bar-chart',
    title: 'Bar chart',
    group: 'Charts',
    load: () => import('./chart-bar/chart-bar-page').then((m) => m.ChartBarPage),
  },
  {
    path: 'donut-chart',
    title: 'Donut chart',
    group: 'Charts',
    load: () => import('./chart-donut/chart-donut-page').then((m) => m.ChartDonutPage),
  },
  {
    path: 'chart-states',
    title: 'States and mini',
    group: 'Charts',
    load: () => import('./chart-states/chart-states-page').then((m) => m.ChartStatesPage),
  },
];
