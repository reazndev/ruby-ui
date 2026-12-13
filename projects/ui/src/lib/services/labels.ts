import { InjectionToken, Provider, inject } from '@angular/core';

/**
 * Every built-in text the library shows or announces. Keys are grouped by component; a text that
 * holds a value is a function. Replace any of them app-wide with `provideRubyLabels`.
 */
export interface RubyLabels {
  // Shared by several components
  close: string;
  dismiss: string;
  loading: string;
  search: string;
  code: string;
  copied: string;
  remove: string;
  removeItem: (label: string) => string;
  moreCount: (count: number) => string;
  noResults: string;

  // Actions: split button, hold button
  moreOptions: string;
  holdConfirm: string;

  // Media: lightbox
  image: string;
  previousImage: string;
  nextImage: string;
  // Media: carousel
  previousSlide: string;
  nextSlide: string;
  slide: (index: number) => string;
  slidePosition: (index: number, total: number) => string;
  // Media: video, pinch player, pixel playback
  play: string;
  pause: string;
  mute: string;
  unmute: string;
  seek: string;
  fullScreen: string;
  playVideo: string;
  pauseVideo: string;
  // Media: compare, showcase frame
  compare: string;
  showcaseView: string;
  showcasePreview: string;

  // Feedback: toast
  notifications: string;

  // Command menu
  commandMenu: string;
  commandList: string;
  commandBackFrom: (page: string) => string;
  commandRecent: string;
  commandOpen: string;
  commandRun: string;
  commandActions: string;
  commandCloseActions: string;
  commandOpenMenu: string;
  commandEscape: string;

  // Save bar
  unsavedChanges: string;
  discard: string;
  save: string;
  discardAsk: string;
  discardAskAgain: string;
  saveChanges: string;
  discardChanges: string;

  // Auth form
  authAccount: string;
  authSignIn: string;
  authSignUp: string;
  authName: string;
  authEmail: string;
  authEmailPlaceholder: string;
  authContinue: string;
  authCodeSentTo: string;
  authCode: string;
  authVerify: string;
  authOtherEmail: string;
  authResend: string;
  authCheckEmail: string;
  authCreateAccount: string;

  // Onboarding checklist
  onboardingHeading: string;
  onboardingProgress: string;
  onboardingDoneCount: (done: number, total: number) => string;
  onboardingStepDone: (step: string) => string;
  onboardingAllSet: string;

  // Appearance settings
  theme: string;
  themeLight: string;
  themeDark: string;
  motion: string;
  motionSpeed: string;
  speedInstant: string;
  speedSwift: string;
  speedDefault: string;
  speedCalm: string;

  // Page header
  moreActions: string;

  // Fields: number field, search, OTP, file upload
  decrease: string;
  increase: string;
  clearSearch: string;
  oneTimeCode: string;
  dropFiles: string;
  // Fields: password toggle and strength hint. The hint reads "At least 3 more characters." or
  // "Seems pretty secure."; the number and the rating sit between the parts.
  passwordShow: string;
  passwordHide: string;
  passwordAtLeast: string;
  passwordMoreCharacter: string;
  passwordMoreCharacters: string;
  passwordSeems: string;
  passwordSecure: string;
  passwordFairly: string;
  passwordPretty: string;
  passwordVery: string;

  // Navigation: stepper and step track
  steps: string;
  stepperBack: string;
  stepperNext: string;
  stepperFinish: string;
  stepPosition: (index: number, total: number) => string;
  // Navigation: tab bar, breadcrumbs, table of contents, sidebar
  tabBar: string;
  breadcrumbs: string;
  breadcrumbsMore: (count: number) => string;
  toc: string;
  sidebar: string;
  closeNavigation: string;
  expandSidebar: string;
  collapseSidebar: string;
  // Navigation: pagination
  pagination: string;
  previousPage: string;
  nextPage: string;
  page: (page: number) => string;

  // Pickers: select, combobox, multi-select
  selectPlaceholder: string;
  showSuggestions: string;
  showOptions: string;
  multiSelectPlaceholder: string;
  // Pickers: calendar
  previousMonth: string;
  nextMonth: string;
  previousWeek: string;
  nextWeek: string;
  // Pickers: date picker and date range picker
  openCalendar: string;
  pickDate: string;
  pickDates: string;
  quickPicks: string;
  quickRanges: string;
  presetToday: string;
  presetTomorrow: string;
  presetNextWeek: string;
  presetNoDate: string;
  presetLast7Days: string;
  presetLast30Days: string;
  presetThisMonth: string;
  presetNext2Weeks: string;
  day: string;
  month: string;
  year: string;
  dayPlaceholder: string;
  monthPlaceholder: string;
  yearPlaceholder: string;
  // Pickers: time field
  hours: string;
  minutes: string;
  dayPeriod: string;
  // Pickers: color picker
  colorValue: (code: string) => string;
  colorArea: string;
  hue: string;
  hexColor: string;
  swatches: string;
  customColor: string;

  // Tag input, split pane
  tagPlaceholder: string;
  tagNew: string;
  tagAdded: (tag: string) => string;
  tagRemoved: (tag: string) => string;
  resizePanes: string;

  // Stat
  goal: string;

  // Charts
  barChart: string;
  lineChart: string;
  areaChart: string;
  donutChart: string;
  chartSeries: string;
  chartNoData: string;
  chartLoadError: string;
  chartTotal: string;
  chartValue: string;
  chartShare: string;
  chartEmptySummary: (chart: string) => string;
  chartPoints: (chart: string, count: number) => string;
  chartRange: (from: string, to: string) => string;
  chartSeriesRange: (series: string, min: string, max: string, last: string) => string;

  // Data: table, virtual list, diff view, code frame
  selectAllRows: string;
  selectRow: string;
  noRows: string;
  nothingHere: string;
  diffSideBySide: string;
  copyCode: string;
  // Data: sortable list
  nothingToSort: string;
  sortHint: string;
  sortMove: (item: string) => string;
  sortPosition: (item: string, position: number, total: number) => string;
  sortCancelled: string;

  // AI: prompt composer, thread, message, streaming text
  prompt: string;
  promptPlaceholder: string;
  dictate: string;
  stopDictation: string;
  send: string;
  stop: string;
  jumpToLatest: string;
  messageActions: string;
  copy: string;
  edit: string;
  retry: string;
  goodAnswer: string;
  badAnswer: string;
  replyReady: string;
  // AI: model picker
  model: string;
  effort: string;
  modelWithEffort: (model: string, effort: string) => string;
  // AI: reasoning
  thinking: string;
  thoughtFor: (seconds: number) => string;
  toolDone: (tool: string) => string;
  toolFailed: (tool: string) => string;

  // Amount field
  amountMax: string;
  overBalance: string;
  swapCurrencies: string;
  amountIn: (currency: string) => string;
  balance: (amount: string) => string;

  // Blocks: pricing, footer, project grid
  billingPeriod: string;
  monthly: string;
  yearly: string;
  perMonth: string;
  footer: string;
  filterProjects: string;
  openProject: string;
}

export const RUBY_LABELS_EN: RubyLabels = {
  close: 'Close',
  dismiss: 'Dismiss',
  loading: 'Loading',
  search: 'Search',
  code: 'Code',
  copied: 'Copied',
  remove: 'Remove',
  removeItem: (label) => `Remove ${label}`,
  moreCount: (count) => `${count} more`,
  noResults: 'No results',

  moreOptions: 'More options',
  holdConfirm: 'Confirm',

  image: 'Image',
  previousImage: 'Previous image',
  nextImage: 'Next image',
  previousSlide: 'Previous slide',
  nextSlide: 'Next slide',
  slide: (index) => `Slide ${index}`,
  slidePosition: (index, total) => `${index} of ${total}`,
  play: 'Play',
  pause: 'Pause',
  mute: 'Mute',
  unmute: 'Unmute',
  seek: 'Seek',
  fullScreen: 'Full screen',
  playVideo: 'Play video',
  pauseVideo: 'Pause video',
  compare: 'Compare',
  showcaseView: 'View',
  showcasePreview: 'Preview',

  notifications: 'Notifications (F6)',

  commandMenu: 'Command menu',
  commandList: 'Commands',
  commandBackFrom: (page) => `Back from ${page}`,
  commandRecent: 'Recent',
  commandOpen: 'Open',
  commandRun: 'Run',
  commandActions: 'Actions',
  commandCloseActions: 'Close actions',
  commandOpenMenu: 'Open command menu',
  commandEscape: 'Clear, back or close',

  unsavedChanges: 'Unsaved changes',
  discard: 'Discard',
  save: 'Save',
  discardAsk: 'Discard changes?',
  discardAskAgain: 'Discard changes? Press Escape again.',
  saveChanges: 'Save changes',
  discardChanges: 'Discard changes',

  authAccount: 'Account',
  authSignIn: 'Sign in',
  authSignUp: 'Sign up',
  authName: 'Name',
  authEmail: 'Email',
  authEmailPlaceholder: 'you@company.com',
  authContinue: 'Continue',
  authCodeSentTo: 'Enter the code we sent to',
  authCode: 'Code',
  authVerify: 'Verify',
  authOtherEmail: 'Use another email',
  authResend: 'Resend code',
  authCheckEmail: 'Check your email',
  authCreateAccount: 'Create your account',

  onboardingHeading: 'Get started',
  onboardingProgress: 'Setup progress',
  onboardingDoneCount: (done, total) => `${done} of ${total} done`,
  onboardingStepDone: (step) => `${step}, done`,
  onboardingAllSet: "You're all set",

  theme: 'Theme',
  themeLight: 'Light',
  themeDark: 'Dark',
  motion: 'Motion',
  motionSpeed: 'Motion speed',
  speedInstant: 'Instant',
  speedSwift: 'Swift',
  speedDefault: 'Default',
  speedCalm: 'Calm',

  moreActions: 'More actions',

  decrease: 'Decrease',
  increase: 'Increase',
  clearSearch: 'Clear search',
  oneTimeCode: 'One-time code',
  dropFiles: 'Drop files or browse',
  passwordShow: 'Show',
  passwordHide: 'Hide',
  passwordAtLeast: 'At least ',
  passwordMoreCharacter: ' more character.',
  passwordMoreCharacters: ' more characters.',
  passwordSeems: 'Seems ',
  passwordSecure: ' secure.',
  passwordFairly: 'fairly',
  passwordPretty: 'pretty',
  passwordVery: 'very',

  steps: 'Steps',
  stepperBack: 'Back',
  stepperNext: 'Continue',
  stepperFinish: 'Finish',
  stepPosition: (index, total) => `${index} of ${total}`,
  tabBar: 'Main',
  breadcrumbs: 'Breadcrumb',
  breadcrumbsMore: (count) => `Show ${count} more`,
  toc: 'On this page',
  sidebar: 'Sidebar',
  closeNavigation: 'Close navigation',
  expandSidebar: 'Expand sidebar',
  collapseSidebar: 'Collapse sidebar',
  pagination: 'Pagination',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  page: (page) => `Page ${page}`,

  selectPlaceholder: 'Select',
  showSuggestions: 'Show suggestions',
  showOptions: 'Show options',
  multiSelectPlaceholder: 'Add',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  previousWeek: 'Previous week',
  nextWeek: 'Next week',
  openCalendar: 'Open calendar',
  pickDate: 'Pick a date',
  pickDates: 'Pick dates',
  quickPicks: 'Quick picks',
  quickRanges: 'Quick ranges',
  presetToday: 'Today',
  presetTomorrow: 'Tomorrow',
  presetNextWeek: 'Next week',
  presetNoDate: 'No date',
  presetLast7Days: 'Last 7 days',
  presetLast30Days: 'Last 30 days',
  presetThisMonth: 'This month',
  presetNext2Weeks: 'Next 2 weeks',
  day: 'Day',
  month: 'Month',
  year: 'Year',
  dayPlaceholder: 'dd',
  monthPlaceholder: 'mm',
  yearPlaceholder: 'yyyy',
  hours: 'Hours',
  minutes: 'Minutes',
  dayPeriod: 'AM or PM',
  colorValue: (code) => `Color ${code}`,
  colorArea: 'Saturation and brightness',
  hue: 'Hue',
  hexColor: 'Hex color',
  swatches: 'Swatches',
  customColor: 'Custom color',

  tagPlaceholder: 'Add tag',
  tagNew: 'New',
  tagAdded: (tag) => `Added ${tag}`,
  tagRemoved: (tag) => `Removed ${tag}`,
  resizePanes: 'Resize panes',

  goal: 'Goal',

  barChart: 'Bar chart',
  lineChart: 'Line chart',
  areaChart: 'Area chart',
  donutChart: 'Donut chart',
  chartSeries: 'Series',
  chartNoData: 'No data',
  chartLoadError: "Couldn't load data",
  chartTotal: 'Total',
  chartValue: 'Value',
  chartShare: 'Share',
  chartEmptySummary: (chart) => `${chart}, no data.`,
  chartPoints: (chart, count) => `${chart}, ${count} points`,
  chartRange: (from, to) => `, ${from} to ${to}`,
  chartSeriesRange: (series, min, max, last) => `${series}: ${min} to ${max}, last ${last}.`,

  selectAllRows: 'Select all rows',
  selectRow: 'Select row',
  noRows: 'No rows yet',
  nothingHere: 'Nothing here yet',
  diffSideBySide: 'Changes, side by side',
  copyCode: 'Copy code',
  nothingToSort: 'Nothing to sort yet',
  sortHint: 'Drag, or press the arrow keys, Home or End to move.',
  sortMove: (item) => `Move ${item}`,
  sortPosition: (item, position, total) => `${item}, position ${position} of ${total}`,
  sortCancelled: 'Move cancelled',

  prompt: 'Prompt',
  promptPlaceholder: 'Ask anything',
  dictate: 'Dictate',
  stopDictation: 'Stop dictation',
  send: 'Send',
  stop: 'Stop',
  jumpToLatest: 'Jump to latest',
  messageActions: 'Message actions',
  copy: 'Copy',
  edit: 'Edit',
  retry: 'Retry',
  goodAnswer: 'Good answer',
  badAnswer: 'Bad answer',
  replyReady: 'Reply ready',
  model: 'Model',
  effort: 'Effort',
  modelWithEffort: (model, effort) => `${model}, ${effort} effort`,
  thinking: 'Thinking',
  thoughtFor: (seconds) => `Thought for ${seconds}s`,
  toolDone: (tool) => `Done: ${tool}`,
  toolFailed: (tool) => `Failed: ${tool}`,

  amountMax: 'Max',
  overBalance: 'Over balance',
  swapCurrencies: 'Swap currencies',
  amountIn: (currency) => `Amount in ${currency}`,
  balance: (amount) => `Balance ${amount}`,

  billingPeriod: 'Billing period',
  monthly: 'Monthly',
  yearly: 'Yearly',
  perMonth: '/ mo',
  footer: 'Footer',
  filterProjects: 'Filter projects',
  openProject: 'Open project',
};

/** The labels in effect. English unless an injector up the tree provides others. */
export const RUBY_LABELS = new InjectionToken<RubyLabels>('RUBY_LABELS', { providedIn: 'root', factory: () => RUBY_LABELS_EN });

/**
 * Replaces built-in labels for everything under this injector. Keys you leave out keep the labels
 * of the injector above, so a route or component can override a few on top of the app's set.
 *
 *   providers: [provideRubyLabels({ close: 'Schliessen', removeItem: (label) => `${label} entfernen` })]
 */
export function provideRubyLabels(labels: Partial<RubyLabels>): Provider {
  return {
    provide: RUBY_LABELS,
    useFactory: (): RubyLabels => ({ ...(inject(RUBY_LABELS, { skipSelf: true, optional: true }) ?? RUBY_LABELS_EN), ...labels }),
  };
}

/** The labels for the current injector. Call in an injection context. */
export function injectRubyLabels(): RubyLabels {
  return inject(RUBY_LABELS);
}
