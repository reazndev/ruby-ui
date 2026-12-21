import { computed, inject, InjectionToken, type Provider, type Signal } from '@angular/core';

import type { RubyLabels } from '../foundations/config/labels';
import { RubyLocaleState } from '../foundations/config/locale';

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
  video: 'Video',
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
  exitFullScreen: 'Exit full screen',
  playVideo: 'Play video',
  pauseVideo: 'Pause video',
  compare: 'Compare',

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
  changesSaved: 'Changes saved',
  saveFailed: 'Save failed',
  changesDiscarded: 'Changes discarded',
  discard: 'Discard',
  save: 'Save',
  discardAsk: 'Discard changes?',
  discardAskAgain: 'Discard changes? Press Escape again.',
  saveChanges: 'Save changes',
  discardChanges: 'Discard changes',

  theme: 'Theme',
  smoothCaret: 'Smooth caret',
  moreContrast: 'Increase contrast',
  reduceTransparency: 'Reduce transparency',
  themeLight: 'Light',
  themeDark: 'Dark',
  motion: 'Motion',
  motionSpeed: 'Motion speed',
  speedInstant: 'Instant',
  speedSwift: 'Swift',
  speedDefault: 'Default',
  speedCalm: 'Calm',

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
  breadcrumbs: 'Breadcrumb',
  breadcrumbsMore: (count) => `Show ${count} more`,
  toc: 'On this page',
  sidebar: 'Sidebar',
  closeNavigation: 'Close navigation',
  expandSidebar: 'Expand sidebar',
  collapseSidebar: 'Collapse sidebar',
  sidebarChildren: (parent) => `${parent} subitems`,
  sidebarUnread: 'Unread',
  pagination: 'Pagination',
  firstPage: 'First page',
  lastPage: 'Last page',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  page: (page) => `Page ${page}`,

  selectPlaceholder: 'Select',
  showSuggestions: 'Show suggestions',
  showOptions: 'Show options',
  multiSelectPlaceholder: 'Add',
  autocompletePlaceholder: 'Type to search',
  clear: 'Clear',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  previousWeek: 'Previous week',
  nextWeek: 'Next week',
  today: 'Today',
  chooseMonth: 'Choose month',
  chooseYear: 'Choose year',
  openCalendar: 'Open calendar',
  pickDate: 'Pick a date',
  pickDates: 'Pick dates',
  startDate: 'Start date',
  endDate: 'End date',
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
  seconds: 'Seconds',
  dayPeriod: 'AM or PM',
  colorValue: (code) => `Color ${code}`,
  colorArea: 'Saturation and brightness',
  hue: 'Hue',
  hexColor: 'Hex color',
  swatches: 'Swatches',
  customColor: 'Custom color',

  tagPlaceholder: 'Add tag',
  tagNew: 'New',
  tagsAdded: (count) => `Added ${count} tags`,
  sliderMinimum: 'minimum',
  sliderMaximum: 'maximum',
  tagAdded: (tag) => `Added ${tag}`,
  tagRemoved: (tag) => `Removed ${tag}`,
  resizePanes: 'Resize panes',
  collapsePane: 'Collapse pane',
  restorePane: 'Restore pane',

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
  chartSelected: (point) => `${point}, selected`,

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
  reasoning: 'Reasoning',
  thinking: 'Thinking',
  thoughtFor: (seconds) => `Thought for ${seconds}s`,
  toolDone: (tool) => `Done: ${tool}`,
  toolFailed: (tool) => `Failed: ${tool}`,

  billingPeriod: 'Billing period',
  monthly: 'Monthly',
  yearly: 'Yearly',
  perMonth: '/ mo',
  footer: 'Footer',
  filterProjects: 'Filter projects',
  openProject: 'Open project',
};

/**
 * A labels object whose property reads follow `source`. Read in a template or a `computed`, a
 * label updates when the labels change; a value copied once stays as it was.
 */
function live(source: Signal<RubyLabels>): RubyLabels {
  return new Proxy(RUBY_LABELS_EN, {
    get: (_, key): unknown => {
      const label: unknown = Reflect.get(source(), key);
      return label;
    },
    set: () => false,
    defineProperty: () => false,
    deleteProperty: () => false,
  });
}

/** English with the app's labels on top: `provideRuby({ labels })`, then `RubyConfig.setLabels`. */
function appLabels(): RubyLabels {
  const own = inject(RubyLocaleState).labels;
  return live(
    computed(() => {
      const labels = own();
      return Object.keys(labels).length > 0 ? { ...RUBY_LABELS_EN, ...labels } : RUBY_LABELS_EN;
    }),
  );
}

/** The labels in effect. English unless `provideRuby` or an injector up the tree provides others. */
export const RUBY_LABELS = new InjectionToken<RubyLabels>('RUBY_LABELS', {
  providedIn: 'root',
  factory: appLabels,
});

/**
 * Replaces built-in labels for everything under this injector. Keys you leave out keep the labels
 * of the injector above, so a route or component can override a few on top of the app's set.
 * Keys you set here win over `RubyConfig.setLabels`; the others follow it.
 *
 *   providers: [provideRubyLabels({ close: 'Schliessen', removeItem: (label) => `${label} entfernen` })]
 */
export function provideRubyLabels(labels: Partial<RubyLabels>): Provider {
  return {
    provide: RUBY_LABELS,
    useFactory: (): RubyLabels => {
      const parent = inject(RUBY_LABELS, { skipSelf: true, optional: true }) ?? appLabels();
      return live(computed(() => ({ ...parent, ...labels })));
    },
  };
}

/**
 * The labels for the current injector. Call in an injection context. Each property read is live:
 * read labels in a template or a `computed` so they follow `RubyConfig.setLabels`.
 */
export function injectRubyLabels(): RubyLabels {
  return inject(RUBY_LABELS);
}

/**
 * @internal The text of an input that takes its default from a label: the bound value, else the
 * live label. Call in an injection context. Binding `undefined` shows the label again. Keep the
 * input under the public binding name and a different property name, so the property with the
 * binding name reads the shown text.
 *
 *   readonly placeholderOverride = input<string>(undefined, { alias: 'placeholder' });
 *   readonly placeholder = injectLabelOr(this.placeholderOverride, 'search');
 */
export function injectLabelOr<Key extends keyof RubyLabels>(
  own: () => RubyLabels[Key] | undefined,
  key: Key,
): Signal<RubyLabels[Key]> {
  const labels = injectRubyLabels();
  return computed(() => own() ?? labels[key]);
}
