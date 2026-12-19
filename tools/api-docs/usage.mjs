import { accordion, chart, first, picker } from './usage-primary.mjs';

const variants = {
  'act-button-group': {
    Tweak: first['act-button-group'].replace('aria-label', 'size="sm" aria-label'),
  },
  'act-copy-button': {
    Tweak: '<button rubyCopyButton value="npm install &#64;reazndev/ruby-ui">Copy command</button>',
  },
  'act-hold-button': { Tweak: '<button rubyHoldButton [duration]="1500">Delete project</button>' },
  'act-icon-button': {
    Tweak: first['act-icon-button'].replace(
      'rubyIconButton',
      'rubyIconButton round variant="primary"',
    ),
  },
  'act-link': {
    Tweak: '<a rubyLink href="/docs" target="_blank" rel="noopener">Read the docs</a>',
  },
  'act-split-button': { Tweak: first['act-split-button'].replace('[menu]', 'size="sm" [menu]') },
  'act-toggle-button': { Tweak: '<button rubyToggleButton [selected]="true">Mute</button>' },
  'ai-composer': {
    '@versions': '<ruby-prompt-composer look="pill" />',
    Dictating: '<ruby-prompt-composer [dictation]="true" />',
    'Attached and streaming': `<ruby-prompt-composer streaming>
  <ruby-attachment name="notes.txt" />
</ruby-prompt-composer>`,
  },
  'ai-message': { 'Jump to latest': first['ai-chat'] },
  'ai-reasoning': { 'Tool calls': '<ruby-tool-call status="done">Read timetable</ruby-tool-call>' },
  'ai-streaming': {
    'Already there': '<ruby-streaming-text [streaming]="false" text="All checks passed." />',
  },
  'chart-bar': {
    'Grouped and stacked': `<ruby-bar-chart layout="stacked" [labels]="['Mon', 'Tue']"
  [series]="[
    { name: 'Reads', values: [12, 27] },
    { name: 'Writes', values: [3, 9] }
  ]"
/>`,
  },
  'choice-checkbox': { Tweak: '<ruby-checkbox [checked]="true">Email updates</ruby-checkbox>' },
  'choice-radio': { Tweak: first['choice-radio'].replace('value="week"', 'value="day"') },
  'choice-segmented': { Tweak: first['choice-segmented'].replace('value="week"', 'value="day"') },
  colors: {
    Scales: '<span style="color: var(--ruby-900)">Ruby</span>',
    Roles: '<span style="color: var(--fg-2)">Last updated today</span>',
  },
  'data-code': {
    Languages:
      '<ruby-code-block lang="scss" filename="card.scss" code=".card { display: grid; }" />',
  },
  'data-diff': {
    Split: first['data-diff'].replace('filename=', 'view="split" filename='),
    'Try it': first['data-diff'],
  },
  'data-selectable-list': {
    Playground: first['data-selectable-list'].replace('bare', 'bare look="pill"'),
    'Disabled row': first['data-selectable-list'].replace(
      'value="notes"',
      'disabled value="notes"',
    ),
    'Single pick, two lines': first['data-selectable-list']
      .replace('mode="multiple" ', '')
      .replace(
        'Notes',
        '<span rubyOptionLabel>Notes</span><span rubyOptionHint>Updated today</span>',
      ),
  },
  'data-sortable-list': {
    'Try it': first['data-sortable-list'].replace('[items]', 'look="rows" [items]'),
  },
  'data-sparkline': {
    Sizes: first['data-sparkline'].replace('[values]', 'style="width: 120px" [values]'),
  },
  'data-table': {
    'Try it': first['data-table'].replace('<ruby-table', '<ruby-table selectable'),
    'Sticky header': first['data-table'].replace(
      '<ruby-table',
      '<ruby-table look="panel" style="max-height: 240px"',
    ),
  },
  'data-timeline': {
    'Try it': first['data-timeline'].replace('Build passed', 'Build passed in two minutes'),
  },
  'data-tree': {
    'Nothing selected, folders closed': first['data-tree'].replace(
      'children:',
      'open: false, children:',
    ),
  },
  'data-virtual-list': {
    'Try it': first['data-virtual-list'].replace('[items]', 'look="lines" [items]'),
  },
  'disp-avatar': {
    Sizes: '<ruby-avatar name="Toni Ruby" size="48" />',
    'Group: hover or tab in to fan out': `<ruby-avatar-group [people]="[{ name: 'Toni Ruby' }, { name: 'Ivo Park' }]" />`,
  },
  'disp-chip': {
    'With avatar': '<ruby-chip><ruby-avatar rubyLead name="Toni Ruby" />Toni Ruby</ruby-chip>',
  },
  'disp-description-list': {
    Settings: first['disp-description-list'].replace(
      '<ruby-description-list>',
      '<ruby-description-list surface="none">',
    ),
    'Long values and one pair': first['disp-description-list'],
  },
  'disp-list': {
    Settings: first['disp-list'].replace('<ruby-list>', '<ruby-list look="tray">'),
    'Long text and one row':
      '<ruby-list><button rubyListItem>Account and billing preferences</button></ruby-list>',
  },
  'ext-split-pane': {
    Nested: `<ruby-split-pane>
  <div rubyStart>Files</div>
  <ruby-split-pane rubyEnd orientation="vertical">
    <div rubyStart>Editor</div>
    <div rubyEnd>Output</div>
  </ruby-split-pane>
</ruby-split-pane>`,
  },
  'ext-tag-input': {
    'Many tags': `<ruby-tag-input [value]="['Design', 'Research', 'Writing']" aria-label="Tags" />`,
  },
  'fb-skeleton': {
    Usage:
      '<ruby-card [rubySkeleton]="true"><div rubyCardHeader>Usage</div>12,480 credits</ruby-card>',
    'Blocks placed by hand': '<ruby-skeleton />',
  },
  'fb-toast': { Statuses: '<ruby-toast-card status="success" heading="Saved" />' },
  'field-fieldset': { Disabled: first['field-fieldset'].replace('legend=', 'disabled legend=') },
  'field-input': {
    '@versions':
      '<ruby-field variant="floating"><input rubyInput placeholder="Name" aria-label="Name" /></ruby-field>',
    '*': '<ruby-field><input rubyInput value="Toni" aria-label="Name" disabled /></ruby-field>',
    'Trailing slot':
      '<ruby-field><input rubyInput inputmode="decimal" aria-label="Weight" /><span>kg</span></ruby-field>',
  },
  'field-number': {
    '*': '<ruby-number-field [value]="12.5" [step]="0.5" [min]="0" aria-label="Price" />',
  },
  'field-search': {
    States: first['field-search'].replace('type="search"', 'type="search" value="Notes"'),
  },
  'field-upload': { '@versions': '<ruby-dropzone variant="row" multiple />' },
  icons: { States: '<ruby-icon-state [icon]="rubyCopy" state="done" />' },
  interactions: { 'Focus ring': '<button rubyInteractive rubyShape rubyLayer="1">Save</button>' },
  'lay-aspect-frame': { Ratio: first['lay-aspect-frame'].replace('4/5', '16/9') },
  'lay-scroll-area': {
    'On every layer': '<ruby-card><ruby-scroll-area>Activity</ruby-scroll-area></ruby-card>',
    Horizontal: '<ruby-scroll-area orientation="horizontal">Activity</ruby-scroll-area>',
    'Fits, no fade': '<ruby-scroll-area>One entry</ruby-scroll-area>',
  },
  'lay-section': {
    'Try it':
      '<ruby-section heading="Billing" description="Plan and payment details">Studio</ruby-section>',
  },
  'media-image': {
    Grid: `@for (src of ['sig/cover-1.jpg', 'sig/cover-2.jpg']; track src) {
  <ruby-image [src]="src" alt="" ratio="4/5" />
}`,
  },
  'media-lightbox': { 'One photo': first['media-lightbox'] },
  'nav-sidebar': {
    'Collapsed to a rail': first['nav-sidebar'].replace(
      '<ruby-sidebar ',
      '<ruby-sidebar [collapsed]="true" mobile="rail" ',
    ),
  },
  'nav-stepper': {
    'Without controls': first['nav-stepper'].replace(
      '<ruby-stepper>',
      '<ruby-stepper controls="false">',
    ),
  },
  'nav-tabs': {
    '@versions': first['nav-tabs'].replace('<ruby-tabs ', '<ruby-tabs variant="pill" '),
  },
  'ovl-dialog': {
    'Dialog options': first['ovl-dialog'].replace(
      '[rubyDialogTrigger]',
      '[rubyDialogTriggerCloseOnOutsideClick]="false" [rubyDialogTrigger]',
    ),
    'Alert dialog': first['ovl-dialog']
      .replace('<ruby-dialog>', '<ruby-dialog role="alertdialog" tone="danger">')
      .replaceAll('Rename', 'Delete'),
  },
  'ovl-drawer': {
    Live: first['ovl-drawer'].replace('<ruby-drawer>', '<ruby-drawer [snapPoints]="[0.45, 1]">'),
  },
  'ovl-hover-card': { Placements: first['ovl-hover-card'] },
  'ovl-tooltip': {
    'Placements and a disabled trigger':
      '<button rubyButton disabled="soft" rubyTooltip="Save changes">Save</button>',
  },
  'pick-calendar': { Tweak: '<ruby-calendar [(date)]="month" />' },
  'pick-color': { Tweak: '<ruby-color-picker look="inline" />' },
  'pick-date-picker': {
    Tweak: '<ruby-date-picker placeholder="Due date" aria-label="Due date" />',
  },
  'pick-date-range': { Tweak: '<ruby-date-range-picker disabled aria-label="Travel dates" />' },
  'pixel-dither': {
    Algorithms: first['pixel-dither'].replace('rubyDither', 'rubyDither="atkinson"'),
  },
  shape: {
    Notch: `<div [rubyShape]="notchShape" [rubyShapeTarget]="add" rubyLayer="-1">
  Credits
  <button #add rubyInteractive aria-label="Add credits">+</button>
</div>`,
    'Joined group': `<div [rubyShape]="groupShape" [rubyShapeTargets]="[a, b]" rubyLayer="-1">
  <div #a>Files</div>
  <div #b>Activity</div>
</div>`,
    Bridge: `<div [rubyShape]="bridgeShape" [rubyShapeTargets]="[top, bottom]" rubyLayer="-1">
  <div #top>From</div>
  <div #bottom>To</div>
</div>`,
    'Edge notch': `<div [rubyShape]="edgeNotchShape" [rubyShapeTarget]="swap" rubyLayer="-1">
  Pay
  <button #swap rubyInteractive>Swap</button>
</div>`,
  },
  'show2-cursor': {
    Trail: "<ruby-cursor-trail [images]=\"['sig/cover-1.jpg', 'sig/cover-2.jpg']\" />",
  },
  'show2-preloaders': {
    Counter: '<ruby-counter-preloader />',
    '@versions': '<ruby-counter-preloader variant="ring" />',
  },
  'sig-player': { 'Both paints': '<ruby-slide-out-player buttonPaint="control" />' },

  'lay-card': {
    'Corner action': `<ruby-card>
  <div rubyCardHeader>Credits</div>
  <ruby-sliding-number [value]="credits()" />
  <button rubyCardAction rubyIconButton round [icon]="rubyPlus"
    aria-label="Add 250 credits" (click)="addCredits()"></button>
</ruby-card>`,
    'Try it': '<a rubyCard interactive href="/deployments">Deployments</a>',
  },
  'disp-accordion': {
    Settings: accordion.replace(
      '<ruby-accordion value="shipping">',
      '<ruby-accordion type="multiple" look="tray">',
    ),
  },
  'act-button': {
    'Buttons on different surfaces': `<div rubyShape rubyLayer="-1">
  <button rubyButton>Cancel</button>
  <button rubyButton variant="primary">Save</button>
</div>`,
  },
  'choice-switch': { Playground: '<ruby-switch [(checked)]="on">Auto-deploy</ruby-switch>' },
  'choice-slider': { Playground: '<ruby-slider [(value)]="one" label="Volume" />' },
  'chart-area': { 'One series': chart('area') },
  'chart-line': { 'One series': chart('line') },
  'chart-states': { Mini: chart('line', ' mini') },
};

export function usageFor(route, section, html, primary) {
  const sample = variants[route]?.[section] ?? (primary ? first[route] : undefined);
  if (sample) {
    return sample;
  }
  if (
    route.startsWith('pick-') &&
    /^(select|combobox|multi-select|listbox)$/.test(route.slice(5))
  ) {
    const option =
      {
        'With search': ' search',
        Loading: ' loading',
        Disabled: ' disabled',
        'Quiet, for toolbars and dense rows': ' look="quiet"',
      }[section] ?? '';
    return picker(route.slice(5), option);
  }
  if (section === 'Tweak' && route.startsWith('pixel-')) {
    return first[route];
  }
  if (route === 'show2-cursor' && section === '@versions') {
    return variants[route].Trail;
  }
  return html.replace(/^\s*\n/gm, '').trimEnd();
}
