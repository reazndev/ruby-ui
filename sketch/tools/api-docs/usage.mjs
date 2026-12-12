// Use a small, fixed example when the preview demonstrates several settings at once.
const menu = `<ng-template #actions>
  <ruby-menu>
    <button rubyMenuItem>Rename</button>
    <button rubyMenuItem>Duplicate</button>
  </ruby-menu>
</ng-template>`;
const chart = (type, options = '') => `<ruby-${type}-chart${options}
  [labels]="['Mon', 'Tue', 'Wed']"
  [series]="[{ name: 'Requests', values: [12, 27, 18] }]"
/>`;
const picker = (type, options = '') => `<ruby-${type}${options} aria-label="Status"
  [options]="[
    { value: 'open', label: 'Open' },
    { value: 'closed', label: 'Closed' }
  ]"
/>`;
const accordion = `<ruby-accordion value="shipping">
  <ruby-accordion-item value="shipping" title="When will my order arrive?">
    Standard delivery takes three to five business days.
  </ruby-accordion-item>
  <ruby-accordion-item value="returns" title="How do I return an item?">
    Start a return within 30 days.
  </ruby-accordion-item>
</ruby-accordion>`;
const first = {
  'act-action-bar': `<ruby-action-bar aria-label="Message actions">
  <button rubyButton rubyToolbarItem>Reply</button>
  <button rubyButton rubyToolbarItem>Forward</button>
</ruby-action-bar>`,
  'act-button-group': `<ruby-button-group aria-label="Align">
  <button rubyButton>Left</button>
  <button rubyButton>Right</button>
</ruby-button-group>`,
  'act-button': '<button rubyButton variant="primary">Save</button>',
  'act-copy-button': '<button rubyCopyButton value="npm install &#64;reazndev/ruby-ui" aria-label="Copy command"></button>',
  'act-fab': '<button rubyFab [icon]="pencil">New post</button>',
  'act-hold-button': '<button rubyHoldButton>Delete project</button>',
  'act-icon-button': '<button rubyIconButton [icon]="rubyCopy" aria-label="Copy"></button>',
  'act-link': '<a rubyLink href="/changelog">Changelog</a>',
  'act-split-button': `<ruby-split-button [menu]="actions" menuLabel="More actions">Save</ruby-split-button>
${menu}`,
  'act-toggle-button': '<button rubyToggleButton>Mute</button>',
  'act-toolbar': `<ruby-toolbar aria-label="Format">
  <button rubyToggleButton rubyToolbarItem>Bold</button>
  <button rubyToggleButton rubyToolbarItem>Italic</button>
</ruby-toolbar>`,
  'ai-chat': `<ruby-thread>
  <ruby-message from="user">When does the train leave?</ruby-message>
  <ruby-message from="assistant">The next train leaves at 10:15.</ruby-message>
  <ruby-prompt-composer rubyThreadFooter />
</ruby-thread>`,
  'ai-composer': '<ruby-prompt-composer />',
  'ai-message': '<ruby-message from="assistant">Your export is ready.</ruby-message>',
  'ai-reasoning': '<ruby-reasoning [running]="false" [seconds]="4">Checked the timetable.</ruby-reasoning>',
  'ai-streaming': '<ruby-streaming-text text="Your export is ready." />',
  'ai-suggestions': `<ruby-suggestions>
  <button rubySuggestion="Summarize this document">Summarize</button>
  <button rubySuggestion="List the open questions">Open questions</button>
</ruby-suggestions>`,
  'blk-cta': '<ruby-cta-band heading="Start building today"><button rubyButton>Get started</button></ruby-cta-band>',
  'blk-faq': `<ruby-faq heading="Questions"
  [items]="[{ question: 'Can I cancel?', answer: 'Yes, at any time.' }]"
/>`,
  'blk-footer': `<ruby-site-footer [columns]="[
  { heading: 'Product', links: [{ label: 'Pricing', href: '/pricing' }] }
]" />`,
  'blk-hero': `<ruby-hero>
  <ruby-ascii-art rubyHeroArt label="Drifting noise" />
  <h1 rubyHeroTitle>Field notes</h1>
</ruby-hero>`,
  'blk-pricing': `<ruby-pricing [tiers]="[{
  name: 'Studio', monthly: 12, yearly: 120,
  features: ['Shared projects'], cta: 'Choose Studio'
}]" />`,
  'blk-projects': `<ruby-project-grid [projects]="[{
  title: 'Dunes', meta: '2026', cover: 'sig/cover-2.jpg', tags: ['Photo']
}]" />`,
  'chart-area': chart('area'),
  'chart-bar': chart('bar'),
  'chart-line': chart('line'),
  'chart-states': chart('line', ' state="loading"'),
  'chart-donut': `<ruby-donut-chart [slices]="[
  { name: 'Used', value: 38 }, { name: 'Available', value: 62 }
]" />`,
  'choice-checkbox': '<ruby-checkbox>Email updates</ruby-checkbox>',
  'choice-radio': `<ruby-radio-group value="week" aria-label="Digest">
  <ruby-radio value="day">Daily</ruby-radio>
  <ruby-radio value="week">Weekly</ruby-radio>
</ruby-radio-group>`,
  'choice-rating': '<ruby-rating aria-label="Rate your stay" />',
  'choice-segmented': `<ruby-segmented value="week" aria-label="Range">
  <button rubyToggle="day">Day</button>
  <button rubyToggle="week">Week</button>
</ruby-segmented>`,
  'choice-slider': '<ruby-slider [value]="60" label="Volume" />',
  'choice-switch': '<ruby-switch>Auto-deploy</ruby-switch>',
  'choice-toggle-group': `<ruby-toggle-group aria-label="Format">
  <button rubyToggle="bold">Bold</button>
  <button rubyToggle="italic">Italic</button>
</ruby-toggle-group>`,
  colors: '<ruby-badge tone="success">Build passed</ruby-badge>',
  'data-code': `<ruby-code-block lang="ts" code="const count = 3;" />`,
  'data-diff': '<ruby-diff filename="limit.ts" diff="@@ -1 +1 @@&#10;-const limit = 5;&#10;+const limit = 10;" />',
  'data-selectable-list': `<ruby-selectable-list aria-label="Files">
  <div rubyOption value="notes">Notes</div>
  <div rubyOption value="draft">Draft</div>
</ruby-selectable-list>`,
  'data-sortable-list': `<ruby-sortable-list [items]="['Draft', 'Review', 'Publish']">
  <ng-template rubySortableItem let-item>{{ item }}</ng-template>
</ruby-sortable-list>`,
  'data-sparkline': '<ruby-sparkline [values]="[12, 7, 14, 9, 21]" />',
  'data-table': `<ruby-table
  [columns]="[{ key: 'name', label: 'File' }]"
  [data]="[{ name: 'Notes' }, { name: 'Draft' }]"
/>`,
  'data-timeline': `<ruby-timeline>
  <ruby-timeline-item time="2026-12-12T10:15:00Z">Build started</ruby-timeline-item>
  <ruby-timeline-item time="2026-12-12T10:17:00Z">Build passed</ruby-timeline-item>
</ruby-timeline>`,
  'data-tree': `<ruby-tree aria-label="Files"
  [nodes]="[{ label: 'Docs', children: [{ label: 'Notes' }] }]"
/>`,
  'data-virtual-list': `<ruby-virtual-list [items]="['Build', 'Test', 'Deploy']" [itemSize]="34">
  <ng-template rubyVirtualItem let-item>{{ item }}</ng-template>
</ruby-virtual-list>`,
  'disp-accordion': accordion,
  'disp-avatar': '<ruby-avatar name="Toni Ruby" />',
  'disp-badge': '<ruby-badge [count]="3" tone="accent" />',
  'disp-chip': '<ruby-chip>Design</ruby-chip>',
  'disp-collapsible': `<ruby-collapsible>
  <button rubyCollapsibleTrigger>Advanced</button>
  <ruby-collapsible-content>Retry up to three times.</ruby-collapsible-content>
</ruby-collapsible>`,
  'disp-description-list': `<ruby-description-list>
  <div><dt>Plan</dt><dd>Studio</dd></div>
</ruby-description-list>`,
  'disp-list': `<ruby-list>
  <button rubyListItem>Profile</button>
  <button rubyListItem>Billing</button>
</ruby-list>`,
  'disp-meta': '<ruby-meta><span>2 hours ago</span><span>4 comments</span></ruby-meta>',
  'disp-meter': '<ruby-meter [value]="64" aria-label="Storage used" />',
  'disp-progress': '<ruby-progress [value]="60" aria-label="Upload" />',
  'disp-stat': '<ruby-stat label="Revenue" [value]="12480" />',
  'ext-services': `<button rubyButton (click)="announcer.announce('Saved')">Save</button>`,
  'ext-split-pane': `<ruby-split-pane>
  <div rubyStart>Files</div>
  <div rubyEnd>Document</div>
</ruby-split-pane>`,
  'ext-tag-input': '<ruby-tag-input aria-label="Tags" />',
  'fb-alert': '<ruby-alert heading="Build passed" status="success">All checks passed.</ruby-alert>',
  'fb-banner': '<ruby-banner>Scheduled maintenance starts at midnight.</ruby-banner>',
  'fb-empty-state': '<ruby-empty-state [icon]="inbox" text="No new messages" />',
  'fb-skeleton': '<section [rubySkeleton]="true">Loading projects</section>',
  'fb-spinner': '<ruby-spinner />',
  'fb-status-dot': '<ruby-status-dot status="success" />',
  'fb-toast': '<button rubyButton (click)="toaster.show({ title: \'Saved\' })">Save</button>',
  'field-fieldset': '<ruby-fieldset legend="Updates"><ruby-switch>Email</ruby-switch></ruby-fieldset>',
  'field-form-field': `<ruby-form-field>
  <label rubyLabel>Email</label>
  <ruby-field><input rubyInput type="email" /></ruby-field>
</ruby-form-field>`,
  'field-input': '<ruby-field><input rubyInput aria-label="Name" /></ruby-field>',
  'field-kbd': '<ruby-kbd keys="mod+k" />',
  'field-number': '<ruby-number-field aria-label="Quantity" />',
  'field-otp': '<ruby-otp aria-label="Verification code" />',
  'field-password': `<ruby-field rubyPassword>
  <input rubyPasswordInput type="password" aria-label="Password" />
  <button rubyPasswordToggle></button>
</ruby-field>`,
  'field-search': `<ruby-field rubySearch>
  <input rubyInput type="search" aria-label="Search" />
  <button rubySearchClear></button>
</ruby-field>`,
  'field-textarea': '<ruby-field><textarea rubyTextarea rows="3" aria-label="Notes"></textarea></ruby-field>',
  'field-upload': '<ruby-dropzone />',
  fuse: `<div style="position: relative">
  <ruby-fuse [items]="[prev, next]" seam />
  <button #prev rubyInteractive>Previous</button>
  <button #next rubyInteractive>Next</button>
</div>`,
  'fx-animate-height': `<div rubyAnimateHeight>
  @if (error()) { <p>Check the email address.</p> }
</div>`,
  'fx-content-swap': `<ruby-content-swap [key]="copied()">
  {{ copied() ? 'Copied' : 'Copy link' }}
</ruby-content-swap>`,
  'fx-in-view': '<section rubyInView>Recent projects</section>',
  'fx-layout': '<li rubyLayout>In review</li>',
  'fx-pointer': '<article rubySpotlight>Project preview</article>',
  'fx-progressive-blur': '<ruby-progressive-blur side="bottom" />',
  'fx-sliding-number': '<ruby-sliding-number [value]="12480" />',
  'fx-text-loop': `<ruby-text-loop [words]="['Soft', 'Tactile']" />`,
  'fx-text-scramble': '<ruby-text-scramble text="Ready" />',
  'fx-text-shimmer': '<span rubyTextShimmer>Loading</span>',
  'fx-view-transitions': '<main rubyRouteTransition><router-outlet /></main>',
  icons: '<ruby-icon [icon]="rubyPlus" />',
  interactions: '<button rubyShape rubyInteractive rubyLayer="1" rubyPaint="control">Save</button>',
  'lay-aspect-frame': '<ruby-aspect-frame ratio="4/5"><img src="sig/cover-2.jpg" alt="Dunes" /></ruby-aspect-frame>',
  'lay-bento': `<ruby-bento>
  <ruby-card rubyBentoItem>Projects</ruby-card>
  <ruby-card rubyBentoItem>Activity</ruby-card>
</ruby-bento>`,
  'lay-card': `<ruby-card>
  <div rubyCardHeader>Usage</div>
  <span>12,480 of 20,000 credits</span>
</ruby-card>`,
  'lay-scroll-area': '<ruby-scroll-area>Activity</ruby-scroll-area>',
  'lay-section': '<ruby-section heading="Billing">Your next invoice is due on May 6.</ruby-section>',
  'lay-separator': '<ruby-separator />',
  'lay-stack': `<ruby-stack>
  <ruby-switch>Comments</ruby-switch>
  <ruby-switch>Mentions</ruby-switch>
</ruby-stack>`,
  'lay-surface': '<div rubySurface="-1">Project details</div>',
  layers: '<div rubyShape rubyLayer="-1">Settings</div>',
  'media-carousel': `<ruby-carousel label="Covers">
  <img rubySlide src="sig/cover-1.jpg" alt="Coast" />
  <img rubySlide src="sig/cover-2.jpg" alt="Dunes" />
</ruby-carousel>`,
  'media-compare': `<ruby-compare label="Colour grade">
  <img rubyBefore src="media/dunes-before.jpg" alt="Original" />
  <img rubyAfter src="demo/pixel-dunes.jpg" alt="Graded" />
</ruby-compare>`,
  'media-image': '<ruby-image src="demo/pixel-dunes.jpg" alt="Dunes" />',
  'media-lightbox': `<button rubyLightbox aria-label="Enlarge photo">
  <img src="sig/cover-2.jpg" alt="Dunes" />
</button>`,
  'media-marquee': '<ruby-marquee><span>Design</span><span>Engineering</span></ruby-marquee>',
  'media-showcase-frame': `<ruby-showcase-frame code="&lt;button rubyButton&gt;Save&lt;/button&gt;">
  <button rubyButton>Save</button>
</ruby-showcase-frame>`,
  'media-video': '<ruby-video src="demo/pixel-loop.webm" label="Dunes" />',
  motion: `<ruby-segmented aria-label="Motion speed" [value]="motion.speed()"
  (valueChange)="motion.setSpeed($event ?? 2)">
  @for (speed of speeds; track speed.name; let i = $index) {
    <button [rubyToggle]="i">{{ speed.name }}</button>
  }
</ruby-segmented>`,
  'nav-breadcrumbs': `<ruby-breadcrumbs [items]="[{ label: 'Home', href: '/' }, { label: 'Docs' }]" />`,
  'nav-menu': `<ruby-nav-menu aria-label="Main">
  <ruby-nav-item label="Docs">
    <ng-template rubyNavContent>
      <a rubyNavLink href="/installation">Installation</a>
    </ng-template>
  </ruby-nav-item>
</ruby-nav-menu>`,
  'nav-pagination': '<ruby-pagination [pageCount]="12" />',
  'nav-sidebar': `<ruby-sidebar label="Workspace">
  <ruby-sidebar-section label="Projects">
    <a rubySidebarItem label="Inbox" href="/inbox"></a>
  </ruby-sidebar-section>
</ruby-sidebar>`,
  'nav-stepper': `<ruby-stepper>
  <ruby-step label="Details">Your details</ruby-step>
  <ruby-step label="Review">Check your answers</ruby-step>
</ruby-stepper>`,
  'nav-tab-bar': `<ruby-tab-bar [items]="[
  { value: 'home', label: 'Home', icon: rubyHouse },
  { value: 'search', label: 'Search', icon: rubySearch }
]" />`,
  'nav-tabs': `<ruby-tabs value="overview">
  <ruby-tab-list aria-label="Project">
    <button rubyTab value="overview">Overview</button>
    <button rubyTab value="activity">Activity</button>
  </ruby-tab-list>
  <div rubyTabPanel value="overview">Three projects are live.</div>
  <div rubyTabPanel value="activity">Last deploy at 10:17.</div>
</ruby-tabs>`,
  'nav-toc': `<ruby-toc [items]="[{ id: 'usage', label: 'Usage' }]" />
<h2 id="usage">Usage</h2>`,
  'nav-top-bar': '<ruby-top-bar>Projects</ruby-top-bar>',
  'ovl-context-menu': `<div [rubyContextMenuTrigger]="actions">Right-click here</div>
<ng-template #actions>
  <ruby-context-menu>
    <button rubyMenuItem>Rename</button>
  </ruby-context-menu>
</ng-template>`,
  'ovl-dialog': `<button rubyButton [rubyDialogTrigger]="dialog">Rename</button>
<ng-template #dialog>
  <ruby-dialog>
    <h2 rubyDialogTitle>Rename project</h2>
    <button rubyButton rubyDialogClose>Cancel</button>
  </ruby-dialog>
</ng-template>`,
  'ovl-drawer': `<button rubyButton [rubyDialogTrigger]="details">Details</button>
<ng-template #details>
  <ruby-drawer><h2 rubyDialogTitle>Project details</h2></ruby-drawer>
</ng-template>`,
  'ovl-hover-card': `<a href="/team" [rubyHoverCardTrigger]="profile">Toni Ruby</a>
<ng-template #profile>
  <ruby-hover-card>Product designer</ruby-hover-card>
</ng-template>`,
  'ovl-menu': `<button rubyButton [rubyMenuTrigger]="actions">Actions</button>
${menu}`,
  'ovl-popover': `<button rubyButton [rubyPopoverTrigger]="share">Share</button>
<ng-template #share>
  <ruby-popover>Anyone with the link can view.</ruby-popover>
</ng-template>`,
  'ovl-tooltip': '<button rubyButton rubyTooltip="Save changes" rubyTooltipKbd="mod+s">Save</button>',
  'pat-appearance': '<ruby-appearance-settings />',
  'pat-auth': '<ruby-auth-form />',
  'pat-command-menu': `<button rubyButton [rubyCommandTrigger]="menu">Search</button>
<ruby-command-menu #menu [commands]="[{ id: 'new', label: 'New file' }]" />`,
  'pat-empty-state': '<ruby-state-view heading="No issues yet" />',
  'pat-onboarding': `<ruby-onboarding-checklist [steps]="[
  { id: 'profile', title: 'Add a profile photo', done: false }
]" />`,
  'pat-page-header': '<ruby-page-header heading="Issues" description="Everything assigned to you." />',
  'pat-save-bar': '<ruby-save-bar [dirty]="true" note="Unsaved preferences" />',
  'pat-settings': `<ruby-settings-section heading="Notifications">
  <ruby-settings-row label="Email"><ruby-switch /></ruby-settings-row>
</ruby-settings-section>`,
  'pick-calendar': '<ruby-calendar />',
  'pick-color': '<ruby-color-picker />',
  'pick-combobox': picker('combobox'),
  'pick-date-picker': '<ruby-date-picker aria-label="Due date" />',
  'pick-date-range': '<ruby-date-range-picker aria-label="Travel dates" />',
  'pick-listbox': picker('listbox'),
  'pick-multi-select': picker('multi-select'),
  'pick-select': picker('select'),
  'pick-time-field': '<ruby-time-field aria-label="Start time" />',
  'pixel-ascii-art': '<ruby-ascii-art label="Drifting noise" />',
  'pixel-ascii': '<figure rubyAscii><img src="demo/pixel-dunes.jpg" alt="Dunes" /></figure>',
  'pixel-dither': '<figure rubyDither><img src="demo/pixel-dunes.jpg" alt="Dunes" /></figure>',
  'pixel-gradient': '<canvas rubyGradient></canvas>',
  'pixel-living-ascii': '<figure rubyLivingAscii><img src="demo/pixel-dunes.jpg" alt="Dunes" /></figure>',
  'pixel-shader': '<figure rubyPixelFx><img src="demo/pixel-dunes.jpg" alt="Dunes" /></figure>',
  shape: '<div rubyShape rubyLayer="-1">Project details</div>',
  'show-dock': `<ruby-dock [items]="[{ id: 'home', label: 'Home', icon: rubyHouse }]" />`,
  'show-morph-dialog': '<ruby-morph-dialog src="sig/cover-2.jpg" title="Dunes" />',
  'show-morph-popover': `<ruby-morph-popover label="Share" [icon]="rubyShare">
  <button rubyButton>Copy link</button>
</ruby-morph-popover>`,
  'show2-cursor': '<div rubyCursor>Move the pointer here</div>',
  'show2-motion-grid': '<ruby-motion-grid />',
  'show2-preloaders': '<ruby-words-preloader />',
  'sig-amount': `<ruby-amount-field [pair]="[
  { code: 'USD', symbol: '$', rate: 1 },
  { code: 'EUR', symbol: '€', rate: 0.9 }
]" />`,
  'sig-caret': '<input rubySmoothCaret aria-label="Name" />',
  'sig-gallery': `<ruby-expand-gallery [items]="[
  { src: 'sig/cover-1.jpg', alt: 'Coast' },
  { src: 'sig/cover-2.jpg', alt: 'Dunes' }
]" />`,
  'sig-player': '<ruby-pinch-player />',
  'sig-roster': `<ruby-roster [people]="[{ name: 'Toni Ruby' }, { name: 'Ivo Park' }]" />`,
};

const variants = {
  'act-button-group': { Tweak: first['act-button-group'].replace('aria-label', 'size="sm" aria-label') },
  'act-copy-button': { Tweak: '<button rubyCopyButton value="npm install &#64;reazndev/ruby-ui">Copy command</button>' },
  'act-hold-button': { Tweak: '<button rubyHoldButton [duration]="1500">Delete project</button>' },
  'act-icon-button': { Tweak: first['act-icon-button'].replace('rubyIconButton', 'rubyIconButton round variant="primary"') },
  'act-link': { Tweak: '<a rubyLink href="/docs" target="_blank" rel="noopener">Read the docs</a>' },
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
  'ai-streaming': { 'Already there': '<ruby-streaming-text [streaming]="false" text="All checks passed." />' },
  'chart-bar': { 'Grouped and stacked': `<ruby-bar-chart layout="stacked" [labels]="['Mon', 'Tue']"
  [series]="[
    { name: 'Reads', values: [12, 27] },
    { name: 'Writes', values: [3, 9] }
  ]"
/>` },
  'choice-checkbox': { Tweak: '<ruby-checkbox [checked]="true">Email updates</ruby-checkbox>' },
  'choice-radio': { Tweak: first['choice-radio'].replace('value="week"', 'value="day"') },
  'choice-segmented': { Tweak: first['choice-segmented'].replace('value="week"', 'value="day"') },
  colors: {
    Scales: '<span style="color: var(--ruby-900)">Ruby</span>',
    Roles: '<span style="color: var(--fg-2)">Last updated today</span>',
  },
  'data-code': { Languages: '<ruby-code-block lang="scss" filename="card.scss" code=".card { display: grid; }" />' },
  'data-diff': { Split: first['data-diff'].replace('filename=', 'view="split" filename='), 'Try it': first['data-diff'] },
  'data-selectable-list': {
    Playground: first['data-selectable-list'].replace('aria-label', 'multiple aria-label'),
    'Disabled row': first['data-selectable-list'].replace('value="notes"', 'disabled value="notes"'),
    'Single pick, two lines': first['data-selectable-list'].replace('Notes', 'Notes<br />Updated today'),
  },
  'data-sortable-list': { 'Try it': first['data-sortable-list'].replace('[items]', 'look="rows" [items]') },
  'data-sparkline': { Sizes: first['data-sparkline'].replace('[values]', 'style="width: 120px" [values]') },
  'data-table': {
    'Try it': first['data-table'].replace('<ruby-table', '<ruby-table selectable'),
    'Sticky header': first['data-table'].replace('<ruby-table', '<ruby-table look="panel" style="max-height: 240px"'),
  },
  'data-timeline': { 'Try it': first['data-timeline'].replace('Build passed', 'Build passed in two minutes') },
  'data-tree': { 'Nothing selected, folders closed': first['data-tree'].replace('children:', 'open: false, children:') },
  'data-virtual-list': { 'Try it': first['data-virtual-list'].replace('[items]', 'look="lines" [items]') },
  'disp-avatar': {
    Sizes: '<ruby-avatar name="Toni Ruby" size="48" />',
    'Group: hover or tab in to fan out': `<ruby-avatar-group [people]="[{ name: 'Toni Ruby' }, { name: 'Ivo Park' }]" />`,
  },
  'disp-chip': { 'With avatar': '<ruby-chip><ruby-avatar rubyLead name="Toni Ruby" />Toni Ruby</ruby-chip>' },
  'disp-description-list': {
    Settings: first['disp-description-list'].replace('<ruby-description-list>', '<ruby-description-list surface="none">'),
    'Long values and one pair': first['disp-description-list'],
  },
  'disp-list': {
    Settings: first['disp-list'].replace('<ruby-list>', '<ruby-list look="tray">'),
    'Long text and one row': '<ruby-list><button rubyListItem>Account and billing preferences</button></ruby-list>',
  },
  'disp-meta': { 'Narrow: items wrap as a group': first['disp-meta'].replace('<ruby-meta>', '<ruby-meta style="max-width: 120px">') },
  'disp-stat': { Settings: '<ruby-stat label="Revenue" [value]="12480" [trend]="12" />' },
  'ext-split-pane': { Nested: `<ruby-split-pane>
  <div rubyStart>Files</div>
  <ruby-split-pane rubyEnd orientation="vertical">
    <div rubyStart>Editor</div>
    <div rubyEnd>Output</div>
  </ruby-split-pane>
</ruby-split-pane>` },
  'ext-tag-input': { 'Many tags': `<ruby-tag-input [value]="['Design', 'Research', 'Writing']" aria-label="Tags" />` },
  'fb-skeleton': {
    Usage: '<ruby-card [rubySkeleton]="true"><div rubyCardHeader>Usage</div>12,480 credits</ruby-card>',
    'Blocks placed by hand': '<ruby-skeleton />',
  },
  'fb-toast': { Statuses: '<ruby-toast-card status="success" heading="Saved" />' },
  'field-fieldset': { Disabled: first['field-fieldset'].replace('legend=', 'disabled legend=') },
  'field-input': {
    '@versions': '<ruby-field variant="floating"><input rubyInput placeholder="Name" aria-label="Name" /></ruby-field>',
    '*': '<ruby-field><input rubyInput value="Toni" aria-label="Name" disabled /></ruby-field>',
    'Trailing slot': '<ruby-field><input rubyInput inputmode="decimal" aria-label="Weight" /><span>kg</span></ruby-field>',
  },
  'field-number': { '*': '<ruby-number-field [value]="12.5" [step]="0.5" [min]="0" aria-label="Price" />' },
  'field-search': { States: first['field-search'].replace('type="search"', 'type="search" value="Notes"') },
  'field-upload': { '@versions': '<ruby-dropzone variant="row" multiple />' },
  icons: { States: '<ruby-icon-state [icon]="rubyCopy" state="done" />' },
  interactions: { 'Focus ring': '<button rubyInteractive rubyShape rubyLayer="1">Save</button>' },
  'lay-aspect-frame': { Ratio: first['lay-aspect-frame'].replace('4/5','16/9') },
  'lay-scroll-area': {
    'On every layer': '<ruby-card><ruby-scroll-area>Activity</ruby-scroll-area></ruby-card>',
    Horizontal: '<ruby-scroll-area orientation="horizontal">Activity</ruby-scroll-area>',
    'Fits, no fade': '<ruby-scroll-area>One entry</ruby-scroll-area>',
  },
  'lay-section': { 'Try it': '<ruby-section heading="Billing" description="Plan and payment details">Studio</ruby-section>' },
  'media-image': { Grid: `@for (src of ['sig/cover-1.jpg', 'sig/cover-2.jpg']; track src) {
  <ruby-image [src]="src" alt="" ratio="4/5" />
}` },
  'media-lightbox': { 'One photo': first['media-lightbox'] },
  'nav-sidebar': { 'Collapsed to a rail': first['nav-sidebar'].replace('<ruby-sidebar ', '<ruby-sidebar [collapsed]="true" mobile="rail" ') },
  'nav-stepper': { 'Without controls': first['nav-stepper'].replace('<ruby-stepper>', '<ruby-stepper controls="false">') },
  'nav-tabs': { '@versions': first['nav-tabs'].replace('<ruby-tabs ', '<ruby-tabs variant="pill" ') },
  'ovl-dialog': {
    'Dialog options': first['ovl-dialog'].replace('[rubyDialogTrigger]', '[rubyDialogTriggerCloseOnOutsideClick]="false" [rubyDialogTrigger]'),
    'Alert dialog': first['ovl-dialog'].replace('<ruby-dialog>', '<ruby-dialog role="alertdialog" tone="danger">').replaceAll('Rename', 'Delete'),
  },
  'ovl-drawer': { Live: first['ovl-drawer'].replace('<ruby-drawer>', '<ruby-drawer [snapPoints]="[0.45, 1]">') },
  'ovl-hover-card': { Placements: first['ovl-hover-card'] },
  'ovl-tooltip': { 'Placements and a disabled trigger': '<button rubyButton disabled="soft" rubyTooltip="Save changes">Save</button>' },
  'pick-calendar': { Tweak: '<ruby-calendar [(date)]="month" />' },
  'pick-color': { Tweak: '<ruby-color-picker look="inline" />' },
  'pick-date-picker': { Tweak: '<ruby-date-picker placeholder="Due date" aria-label="Due date" />' },
  'pick-date-range': { Tweak: '<ruby-date-range-picker disabled aria-label="Travel dates" />' },
  'pixel-dither': { Algorithms: first['pixel-dither'].replace('rubyDither', 'rubyDither="atkinson"') },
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
  'show2-cursor': { Trail: '<ruby-cursor-trail [images]="[\'sig/cover-1.jpg\', \'sig/cover-2.jpg\']" />' },
  'show2-preloaders': { Counter: '<ruby-counter-preloader />', '@versions': '<ruby-words-preloader />' },
  'sig-player': { 'Both paints': '<ruby-pinch-player buttonPaint="control" />' },

  'lay-card': {
    'Corner action': `<ruby-card>
  <div rubyCardHeader>Credits</div>
  <ruby-sliding-number [value]="credits()" />
  <button rubyCardAction rubyIconButton round [icon]="rubyPlus"
    aria-label="Add 250 credits" (click)="addCredits()"></button>
</ruby-card>`,
    'Try it': '<a rubyCard interactive href="/deployments">Deployments</a>',
  },
  'disp-accordion': { Settings: accordion.replace('<ruby-accordion value="shipping">', '<ruby-accordion type="multiple" look="tray">') },
  'act-button': {
    'Buttons on different surfaces': `<div rubyShape rubyLayer="-1">
  <button rubyButton>Cancel</button>
  <button rubyButton variant="primary">Save</button>
</div>`,
    Playground: '<button rubyButton variant="primary" size="lg">Save changes</button>',
  },
  'choice-switch': { Playground: '<ruby-switch [(checked)]="on">Auto-deploy</ruby-switch>' },
  'choice-slider': { Playground: '<ruby-slider [(value)]="one" label="Volume" />' },
  'chart-area': { 'One series': chart('area') },
  'chart-line': { 'One series': chart('line') },
  'chart-states': { Mini: chart('line', ' mini') },
};

export function usageFor(route, section, html, primary) {
  const sample = variants[route]?.[section] ?? (primary ? first[route] : undefined);
  if (sample) return sample;
  if (route.startsWith('pick-') && /^(select|combobox|multi-select|listbox)$/.test(route.slice(5))) {
    const option = { 'With search': ' search', Loading: ' loading', Disabled: ' disabled',
      'Quiet, for toolbars and dense rows': ' look="quiet"' }[section] ?? '';
    return picker(route.slice(5), option);
  }
  if (section === 'Tweak' && route.startsWith('pixel-')) return first[route];
  if (route === 'show2-cursor' && section === '@versions') return variants[route].Trail;
  return html.replace(/^\s*\n/gm, '').trimEnd();
}
