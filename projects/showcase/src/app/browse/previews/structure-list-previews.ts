import { ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import {
  RuCollapsible,
  RuCollapsibleContent,
  RuCollapsibleTrigger,
  RuDescriptionList,
  RuIcon,
  RuList,
  RuListItem,
  RuOption,
  RuSelectableList,
  RuSortableItem,
  RuSortableList,
  RuSplitAccordion,
  RuSplitAccordionItem,
  RuTree,
  RuTreeNode,
  RuVirtualItem,
  RuVirtualList,
  ruBell,
  ruChevronDown,
  ruCreditCard,
  ruFileText,
  ruInbox,
  ruLock,
  ruSend,
  ruStar,
} from '@ruby/ui';
import { previewLoop } from '../preview';

/** Two rows open and close in turn; the height animates and the chevron turns. */
@Component({
  selector: 'sc-collapsible-preview',
  imports: [RuCollapsible, RuCollapsibleTrigger, RuCollapsibleContent, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (row of rows; track row.title; let i = $index) {
      <div ruCollapsible [open]="open() === i">
        <button ruCollapsibleTrigger>{{ row.title }} <ru-icon class="ru-chevron" [icon]="chevron" /></button>
        <ru-collapsible-content><p>{{ row.body }}</p></ru-collapsible-content>
      </div>
    }
  `,
  styles: ':host { display: grid; gap: 6px; width: min(100%, 240px); align-self: start; font-size: 13px; } p { margin: 6px 0 0; color: var(--fg-2); }',
})
export class CollapsiblePreview {
  protected readonly chevron = ruChevronDown;
  protected readonly rows = [
    { title: 'Advanced', body: 'Retries, timeouts and the region for new deploys.' },
    { title: 'Webhooks', body: 'Post each deploy to a URL you choose.' },
  ];
  protected readonly open = signal<number | null>(0);

  constructor() {
    previewLoop([0, null, 1, null].map((i) => () => this.open.set(i)));
  }
}

/** The raised selection slides from row to row. */
@Component({
  selector: 'sc-list-preview',
  imports: [RuList, RuListItem, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-list>
      @for (n of rows; track n.title; let i = $index) {
        <button ruListItem [selected]="selected() === i"><ru-icon ruLead [icon]="n.icon" />{{ n.title }}<span ruMeta>{{ n.count }}</span></button>
      }
    </ru-list>
  `,
  styles: ':host { width: min(100%, 240px); font-size: 13px; }',
})
export class ListPreview {
  protected readonly rows = [
    { title: 'Inbox', icon: ruInbox, count: 12 },
    { title: 'Starred', icon: ruStar, count: 3 },
    { title: 'Sent', icon: ruSend, count: 48 },
    { title: 'Drafts', icon: ruFileText, count: 2 },
  ];
  protected readonly selected = signal(0);

  constructor() {
    previewLoop([0, 1, 3, 2].map((i) => () => this.selected.set(i)));
  }
}

/** Label and value rows in a well; the plan changes and the values follow. */
@Component({
  selector: 'sc-description-list-preview',
  imports: [RuDescriptionList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dl ruDescriptionList>
      @for (p of plans[plan()]; track p.k) {
        <div><dt>{{ p.k }}</dt><dd>{{ p.v }}</dd></div>
      }
    </dl>
  `,
  styles: ':host { width: min(100%, 250px); font-size: 13px; }',
})
export class DescriptionListPreview {
  protected readonly plans = [
    [
      { k: 'Plan', v: 'Pro' },
      { k: 'Seats', v: '4 of 5' },
      { k: 'Renews', v: 'Mar 12' },
    ],
    [
      { k: 'Plan', v: 'Team' },
      { k: 'Seats', v: '12 of 20' },
      { k: 'Renews', v: 'Apr 3' },
    ],
  ];
  protected readonly plan = signal(0);

  constructor() {
    previewLoop([0, 1].map((i) => () => this.plan.set(i)));
  }
}

/** One spring opens an item, splits the stack and rounds every corner it touches. */
@Component({
  selector: 'sc-split-accordion-preview',
  imports: [RuSplitAccordion, RuSplitAccordionItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-split-accordion [value]="open()">
      @for (row of rows; track row.value) {
        <ru-split-accordion-item [value]="row.value" [title]="row.title" [icon]="row.icon">{{ row.body }}</ru-split-accordion-item>
      }
    </ru-split-accordion>
  `,
  styles: ':host { width: min(100%, 260px); font-size: 13px; }',
})
export class SplitAccordionPreview {
  protected readonly rows = [
    { value: 'payments', title: 'Payments', icon: ruCreditCard, body: 'Cards and payouts.' },
    { value: 'alerts', title: 'Alerts', icon: ruBell, body: 'Email and push.' },
    { value: 'security', title: 'Security', icon: ruLock, body: 'Keys and sessions.' },
  ];
  protected readonly open = signal<string | null>('payments');

  constructor() {
    previewLoop(['payments', 'alerts', 'security', null].map((v) => () => this.open.set(v)));
  }
}

/** Rows get picked one after another; neighbouring picks fuse into one shape. */
@Component({
  selector: 'sc-selectable-list-preview',
  imports: [RuSelectableList, RuOption],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-selectable-list [value]="picked()" aria-label="Files">
      @for (f of files; track f.id) {
        <div ruOption [value]="f.id">{{ f.name }}<span ruMeta>{{ f.size }}</span></div>
      }
    </ru-selectable-list>
  `,
  styles: ':host { width: min(100%, 240px); font-size: 13px; }',
})
export class SelectableListPreview {
  protected readonly files = [
    { id: 'a', name: 'hero.png', size: '1.2 MB' },
    { id: 'b', name: 'notes.md', size: '4 KB' },
    { id: 'c', name: 'deck.pdf', size: '3.8 MB' },
    { id: 'd', name: 'clip.mp4', size: '24 MB' },
  ];
  protected readonly picked = signal<string[]>(['b']);

  constructor() {
    previewLoop([['b'], ['b', 'c'], ['a', 'b', 'c'], ['a', 'd'], []].map((v) => () => this.picked.set(v)));
  }
}

/** Ten thousand log rows scroll by under the fading edges; only a few are ever in the DOM. */
@Component({
  selector: 'sc-virtual-list-preview',
  imports: [RuVirtualList, RuVirtualItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-virtual-list [items]="logs" [itemSize]="30">
      <ng-template ruVirtualItem let-log>
        <span class="no">{{ log.id }}</span>
        <span class="lvl" [attr.data-level]="log.level">{{ log.level }}</span>
        <span class="msg">{{ log.message }}</span>
      </ng-template>
    </ru-virtual-list>
  `,
  styles: `
    :host { width: 100%; --vlist-h: 180px; font-size: 12px; font-variant-numeric: tabular-nums; }
    .no { width: 5ch; color: var(--fg-3); text-align: right; }
    .lvl { width: 4ch; color: var(--fg-3); }
    .lvl[data-level='warn'] { color: var(--warning-fg); }
    .msg { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  `,
})
export class VirtualListPreview {
  private readonly messages = ['GET /users', 'cache miss', 'POST /deploy', 'slow query', 'GET /health'];
  protected readonly logs = Array.from({ length: 10000 }, (_, i) => ({
    id: i + 1,
    level: i % 7 === 3 ? 'warn' : 'info',
    message: this.messages[i % this.messages.length],
  }));
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    const scroll = (top: number) => () => this.host.querySelector('.ru-vlist-viewport')?.scrollTo({ top, behavior: 'smooth' });
    previewLoop([scroll(0), scroll(240), scroll(600), scroll(1200)]);
  }
}

/** A folder opens with its indent guide, a file inside is picked, the folder closes again. */
@Component({
  selector: 'sc-tree-preview',
  imports: [RuTree],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-tree [nodes]="files" aria-label="Files" />`,
  styles: ':host { width: min(100%, 240px); align-self: start; font-size: 13px; }',
})
export class TreePreview {
  protected readonly files: RuTreeNode[] = [
    {
      label: 'src',
      children: [
        { label: 'app.ts', meta: '2 KB' },
        { label: 'styles', children: [{ label: 'theme.scss' }, { label: 'shape.scss' }] },
      ],
    },
    { label: 'README.md' },
    { label: 'package.json' },
  ];
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    // Rows take clicks only, like a user's; the event does not bubble to the card's link.
    const click = (label: string) => () => {
      const rows = [...this.host.querySelectorAll<HTMLElement>('.ru-tree-row')];
      rows.find((r) => r.querySelector('.ru-tree-label')?.textContent === label)?.dispatchEvent(new MouseEvent('click'));
    };
    previewLoop([click('README.md'), click('src'), click('styles'), click('shape.scss'), click('styles'), click('src')]);
  }
}

/** Tasks swap places as their priority changes. */
@Component({
  selector: 'sc-sortable-list-preview',
  imports: [RuSortableList, RuSortableItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-sortable-list [items]="tasks()" [label]="title">
      <ng-template ruSortableItem let-t><span class="row">{{ t.title }}<span class="due">{{ t.due }}</span></span></ng-template>
    </ru-sortable-list>
  `,
  styles: `
    :host { width: min(100%, 250px); font-size: 13px; }
    .row { display: flex; justify-content: space-between; gap: 8px; width: 100%; }
    .due { color: var(--fg-3); }
  `,
})
export class SortableListPreview {
  private readonly all = [
    { title: 'Write release notes', due: 'Mon' },
    { title: 'Fix the toast stack', due: 'Tue' },
    { title: 'Ship the notch card', due: 'Fri' },
  ];
  protected readonly tasks = signal(this.all);
  protected readonly title = (t: { title: string }) => t.title;

  constructor() {
    const order = (...i: number[]) => () => this.tasks.set(i.map((n) => this.all[n]));
    previewLoop([order(0, 1, 2), order(2, 0, 1), order(2, 1, 0)]);
  }
}
