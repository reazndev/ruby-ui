import { InjectionToken, Provider, inject } from '@angular/core';
import { RUBY_LABELS_OVERRIDE } from '../foundations/config/config';

import type { RubyLabels } from '../foundations/config/labels';
export type { RubyLabels } from '../foundations/config/labels';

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

/** English with the app's `provideRuby({ labels })` on top. */
function appLabels(): RubyLabels {
  const own = inject(RUBY_LABELS_OVERRIDE);
  return Object.keys(own).length ? { ...RUBY_LABELS_EN, ...own } : RUBY_LABELS_EN;
}

/** The labels in effect. English unless `provideRuby` or an injector up the tree provides others. */
export const RUBY_LABELS = new InjectionToken<RubyLabels>('RUBY_LABELS', { providedIn: 'root', factory: appLabels });

/**
 * Replaces built-in labels for everything under this injector. Keys you leave out keep the labels
 * of the injector above, so a route or component can override a few on top of the app's set.
 *
 *   providers: [provideRubyLabels({ close: 'Schliessen', removeItem: (label) => `${label} entfernen` })]
 */
export function provideRubyLabels(labels: Partial<RubyLabels>): Provider {
  return {
    provide: RUBY_LABELS,
    useFactory: (): RubyLabels => ({ ...(inject(RUBY_LABELS, { skipSelf: true, optional: true }) ?? appLabels()), ...labels }),
  };
}

/** The labels for the current injector. Call in an injection context. */
export function injectRubyLabels(): RubyLabels {
  return inject(RUBY_LABELS);
}
