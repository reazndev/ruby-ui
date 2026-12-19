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
  'act-button-group': `<ruby-button-group aria-label="Align">
  <button rubyButton>Left</button>
  <button rubyButton>Right</button>
</ruby-button-group>`,
  'act-button': '<button rubyButton variant="primary">Save</button>',
  'act-copy-button':
    '<button rubyCopyButton value="npm install &#64;reazndev/ruby-ui" aria-label="Copy command"></button>',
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
  'ai-reasoning':
    '<ruby-reasoning [running]="false" [seconds]="4">Checked the timetable.</ruby-reasoning>',
  'ai-streaming': '<ruby-streaming-text text="Your export is ready." />',
  'ai-suggestions': `<ruby-suggestions>
  <button rubySuggestion="Summarize this document">Summarize</button>
  <button rubySuggestion="List the open questions">Open questions</button>
</ruby-suggestions>`,
  'blk-cta':
    '<ruby-cta-band heading="Start building today"><button rubyButton>Get started</button></ruby-cta-band>',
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
  title: 'Summit', meta: '2026', cover: 'sig/cover-2.jpg', tags: ['Photo']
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
  'data-diff':
    '<ruby-diff filename="limit.ts" diff="@@ -1 +1 @@&#10;-const limit = 5;&#10;+const limit = 10;" />',
  'data-selectable-list': `<ruby-listbox mode="multiple" bare aria-label="Files">
  <div rubyOption value="notes">Notes</div>
  <div rubyOption value="draft">Draft</div>
</ruby-listbox>`,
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
  'disp-meter': '<ruby-meter [value]="64" aria-label="Storage used" />',
  'disp-progress': '<ruby-progress [value]="60" aria-label="Upload" />',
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
  'field-fieldset':
    '<ruby-fieldset legend="Updates"><ruby-switch>Email</ruby-switch></ruby-fieldset>',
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
  'field-textarea':
    '<ruby-field><textarea rubyTextarea rows="3" aria-label="Notes"></textarea></ruby-field>',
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
  'lay-aspect-frame':
    '<ruby-aspect-frame ratio="4/5"><img src="sig/cover-2.jpg" alt="Peak above the clouds" /></ruby-aspect-frame>',
  'lay-card': `<ruby-card>
  <div rubyCardHeader>Usage</div>
  <span>12,480 of 20,000 credits</span>
</ruby-card>`,
  'lay-scroll-area': '<ruby-scroll-area>Activity</ruby-scroll-area>',
  'lay-section':
    '<ruby-section heading="Billing">Your next invoice is due on May 6.</ruby-section>',
  'lay-separator': '<ruby-separator />',
  'lay-stack': `<ruby-stack>
  <ruby-switch>Comments</ruby-switch>
  <ruby-switch>Mentions</ruby-switch>
</ruby-stack>`,
  'lay-surface': '<div rubySurface="-1">Project details</div>',
  layers: '<div rubyShape rubyLayer="-1">Settings</div>',
  'media-carousel': `<ruby-carousel label="Covers">
  <img rubySlide src="sig/cover-1.jpg" alt="Dolomite ridge at sunrise" />
  <img rubySlide src="sig/cover-2.jpg" alt="Peak above the clouds" />
</ruby-carousel>`,
  'media-compare': `<ruby-compare label="Colour grade">
  <img rubyBefore src="media/lake-before.jpg" alt="Original" />
  <img rubyAfter src="media/lake-after.jpg" alt="Graded" />
</ruby-compare>`,
  'media-image': '<ruby-image src="media/wide-1.jpg" alt="Peaks above the fog" />',
  'media-lightbox': `<button rubyLightbox aria-label="Enlarge photo">
  <img src="sig/cover-2.jpg" alt="Peak above the clouds" />
</button>`,
  'media-marquee': '<ruby-marquee><span>Design</span><span>Engineering</span></ruby-marquee>',
  'media-video': '<ruby-video src="media/fog-loop.webm" label="Peaks in drifting fog" />',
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
  'ovl-tooltip':
    '<button rubyButton rubyTooltip="Save changes" rubyTooltipKbd="mod+s">Save</button>',
  'pat-theme-toggle': '<button rubyThemeToggle></button>',
  'pat-command-menu': `<button rubyButton [rubyCommandTrigger]="menu">Search</button>
<ruby-command-menu #menu [commands]="[{ id: 'new', label: 'New file' }]" />`,
  'pat-save-bar': '<ruby-save-bar [dirty]="true" note="Unsaved preferences" />',
  'pat-settings': `<ruby-settings-section heading="Notifications">
  <ruby-settings-row label="Email"><ruby-switch /></ruby-settings-row>
</ruby-settings-section>`,
  'pick-calendar': '<ruby-calendar />',
  'pick-color': '<ruby-color-picker />',
  'pick-autocomplete':
    '<ruby-autocomplete [options]="cities" [(value)]="city" [icon]="searchIcon" aria-label="Destination city" />',
  'pick-combobox': picker('combobox'),
  'pick-date-picker': '<ruby-date-picker aria-label="Due date" />',
  'pick-date-range': '<ruby-date-range-picker aria-label="Travel dates" />',
  'pick-listbox': picker('listbox'),
  'pick-multi-select': picker('multi-select'),
  'pick-select': picker('select'),
  'pick-time-field': '<ruby-time-field aria-label="Start time" />',
  'pixel-ascii-art': '<ruby-ascii-art label="Drifting noise" />',
  'pixel-ascii':
    '<figure rubyAscii><img src="media/wide-1.jpg" alt="Peaks above the fog" /></figure>',
  'pixel-dither':
    '<figure rubyDither><img src="media/wide-1.jpg" alt="Peaks above the fog" /></figure>',
  'pixel-gradient': '<canvas rubyGradient></canvas>',
  'pixel-living-ascii':
    '<figure rubyLivingAscii><img src="media/wide-1.jpg" alt="Peaks above the fog" /></figure>',
  'pixel-shader':
    '<figure rubyPixelFx><img src="media/wide-1.jpg" alt="Peaks above the fog" /></figure>',
  shape: '<div rubyShape rubyLayer="-1">Project details</div>',
  'show-dock': `<ruby-dock [items]="[{ id: 'home', label: 'Home', icon: rubyHouse }]" />`,
  'show-morph-dialog': '<ruby-morph-dialog src="sig/cover-2.jpg" title="Summit" />',
  'show-morph-popover': `<ruby-morph-popover label="Share" [icon]="rubyShare">
  <button rubyButton>Copy link</button>
</ruby-morph-popover>`,
  'show2-cursor': '<div rubyCursor>Move the pointer here</div>',
  'show2-preloaders': '<ruby-counter-preloader />',
  'sig-caret': '<input rubySmoothCaret aria-label="Name" />',
  'sig-gallery': `<ruby-expand-gallery [items]="[
  { src: 'sig/cover-1.jpg', alt: 'Dolomite ridge at sunrise' },
  { src: 'sig/cover-2.jpg', alt: 'Peak above the clouds' }
]" />`,
  'sig-hover-expand-gallery': `<ruby-hover-expand-gallery aria-label="Alpine light" [items]="[
  { src: 'sig/cover-1.jpg', alt: 'Dolomite ridge at sunrise' },
  { src: 'sig/cover-2.jpg', alt: 'Peak above the clouds' },
  { src: 'sig/cover-6.jpg', alt: 'Glacier lake in a valley' }
]" />`,
  'sig-player': '<ruby-slide-out-player />',
  'sig-roster': `<ruby-roster [people]="[{ name: 'Toni Ruby' }, { name: 'Ivo Park' }]" />`,
};

export { accordion, chart, first, picker };
