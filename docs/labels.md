# Labels

Components show and announce some text of their own: the Close button's name, "No results",
"Loading", the date picker's presets, the save bar's buttons. All of it is in English by default
and comes from one typed object, `RubyLabels`. Give your app its own words with
`provideRubyLabels`.

```ts
import { provideRubyLabels } from '@reazndev/ruby-ui/services';

bootstrapApplication(App, {
  providers: [
    provideRubyLabels({
      close: 'Schliessen',
      dismiss: 'Ausblenden',
      noResults: 'Keine Treffer',
      removeItem: (label) => `${label} entfernen`,
      tagAdded: (tag) => `${tag} hinzugefügt`,
    }),
  ],
});
```

- Pass only the keys you change. The rest keep the labels from the injector above, which is
  English at the root.
- The app's labels can also go in `provideRuby({ labels })` with the rest of the app setup (see
  [configuration.md](configuration.md)). `provideRubyLabels` merges its keys over them, at the root
  in either order and in any part of the app.
- A text that holds a value is a function, such as `removeItem`, `slidePosition` or
  `sortPosition`. It gets the value and returns the whole sentence, so you can put the words in
  your language's order.
- `provideRubyLabels` also works in a route's or a component's `providers`. It merges over the
  app's labels, so a section can change a few of them.
- An input set on one instance still wins: `<ruby-chip removeLabel="Weg">` keeps "Weg" whatever
  the labels say. Inputs such as `placeholder`, `nextLabel` or `copiedLabel` only take their
  default from the labels. Bind `undefined` to show the label again.
- Read the labels in your own components with `injectRubyLabels()`. `RUBY_LABELS_EN` holds the
  English set.

Import `type RubyLabels` from `@reazndev/ruby-ui/services` for the full key list.
Use `sliderMinimum` and `sliderMaximum` for the range thumbs, and `tagsAdded(count)` for pasted tags.
Bind `[aria-label]="translatedName"` on combobox, multi-select, date, date range and time fields.
An attribute binding such as `[attr.aria-label]` stays on the outer element.

## Change the language live

Switch the labels and the locale at runtime through `RubyConfig`. Components on screen update
without being created again:

```ts
import { RubyConfig } from '@reazndev/ruby-ui';

const config = inject(RubyConfig);
config.setLocale('fr-CH');
config.setLabels({ close: 'Fermer', removeItem: (label) => `Retirer ${label}` });
```

- `setLabels` replaces the labels from `provideRuby({ labels })`. Keys you leave out show
  English.
- Keys set with `provideRubyLabels` keep winning, at the root and in a subtree. The keys a
  subtree leaves out follow `setLabels`.
- Reading a label input from TypeScript, such as `select.placeholder()`, returns the text the
  component shows: your binding, or the current label when you bound nothing or `undefined`.
  It follows a label change like the template does.
- In your own components, read `injectRubyLabels()` in a template or a `computed`, so the text
  follows a change. A label copied into a field when the component is created stays as it was.

  ```ts
  private readonly labels = injectRubyLabels();
  protected readonly closeName = computed(() => `${this.labels.close} ${this.name()}`);
  ```

See [Change the language live](configuration.md#change-the-language-live) for the locale.

## Label keys

```ts
interface RubyLabels {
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
  video: string;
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
  exitFullScreen: string;
  playVideo: string;
  pauseVideo: string;
  // Media: compare slider
  compare: string;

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
  changesSaved: string;
  saveFailed: string;
  changesDiscarded: string;
  discard: string;
  save: string;
  discardAsk: string;
  discardAskAgain: string;
  saveChanges: string;
  discardChanges: string;

  // Theme, motion and display preferences
  theme: string;
  smoothCaret: string;
  moreContrast: string;
  reduceTransparency: string;
  themeLight: string;
  themeDark: string;
  motion: string;
  motionSpeed: string;
  speedInstant: string;
  speedSwift: string;
  speedDefault: string;
  speedCalm: string;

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
  // Navigation: breadcrumbs, table of contents, sidebar
  breadcrumbs: string;
  breadcrumbsMore: (count: number) => string;
  toc: string;
  sidebar: string;
  closeNavigation: string;
  expandSidebar: string;
  collapseSidebar: string;
  /** Names the chevron that folds a sidebar parent's children; its state is announced apart. */
  sidebarChildren: (parent: string) => string;
  /** Describes an unread sidebar item; its label stays its name. */
  sidebarUnread: string;
  // Navigation: pagination
  pagination: string;
  firstPage: string;
  lastPage: string;
  previousPage: string;
  nextPage: string;
  page: (page: number) => string;

  // Pickers: select, combobox, multi-select, autocomplete
  selectPlaceholder: string;
  showSuggestions: string;
  showOptions: string;
  multiSelectPlaceholder: string;
  autocompletePlaceholder: string;
  clear: string;
  // Pickers: calendar
  previousMonth: string;
  nextMonth: string;
  previousWeek: string;
  nextWeek: string;
  today: string;
  chooseMonth: string;
  chooseYear: string;
  // Pickers: date picker and date range picker
  openCalendar: string;
  pickDate: string;
  pickDates: string;
  startDate: string;
  endDate: string;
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
  seconds: string;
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
  tagsAdded: (count: number) => string;
  sliderMinimum: string;
  sliderMaximum: string;
  tagRemoved: (tag: string) => string;
  resizePanes: string;
  collapsePane: string;
  restorePane: string;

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
  /** A point's announcement while it is the selected one. */
  chartSelected: (point: string) => string;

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
  reasoning: string;
  thinking: string;
  thoughtFor: (seconds: number) => string;
  toolDone: (tool: string) => string;
  toolFailed: (tool: string) => string;

  // Blocks: pricing, footer, project grid
  billingPeriod: string;
  monthly: string;
  yearly: string;
  perMonth: string;
  footer: string;
  filterProjects: string;
  openProject: string;
}
```
