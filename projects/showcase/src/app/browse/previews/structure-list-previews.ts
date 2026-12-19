import { ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import {
  RubySortableItem,
  RubySortableList,
  RubyTree,
  type RubyTreeNode,
  RubyVirtualItem,
  RubyVirtualList,
} from '@reazndev/ruby-ui/data';
import {
  RubyCollapsible,
  RubyCollapsibleContent,
  RubyCollapsibleTrigger,
  RubyDescriptionList,
  RubyList,
  RubyListItem,
} from '@reazndev/ruby-ui/display';
import {
  rubyChevronDown,
  rubyFileText,
  RubyIcon,
  rubyInbox,
  rubySend,
  rubyStar,
} from '@reazndev/ruby-ui/icons';
import { RubyListbox, RubyOption } from '@reazndev/ruby-ui/pickers';
import { previewLoop } from '@showcase/browse/preview';

/** Two rows open and close in turn; the height animates and the chevron turns. */
@Component({
  selector: 'sc-collapsible-preview',
  imports: [RubyCollapsible, RubyCollapsibleTrigger, RubyCollapsibleContent, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (row of rows; track row.title; let i = $index) {
      <div
        rubyCollapsible
        [open]="open() === i"
      >
        <button rubyCollapsibleTrigger
          >{{ row.title }}
          <ruby-icon
            class="ruby-chevron"
            [icon]="chevron"
        /></button>
        <ruby-collapsible-content
          ><p>{{ row.body }}</p></ruby-collapsible-content
        >
      </div>
    }
  `,
  styles:
    ':host { display: grid; gap: 6px; width: min(100%, 240px); align-self: start; font-size: 13px; } p { margin: 6px 0 0; color: var(--fg-2); }',
})
export class CollapsiblePreview {
  protected readonly chevron = rubyChevronDown;
  protected readonly rows = [
    { title: 'Advanced', body: 'Retries, timeouts and the region for new deploys.' },
    { title: 'Webhooks', body: 'Post each deploy to a URL you choose.' },
  ];
  protected readonly open = signal<number | null>(0);

  constructor() {
    previewLoop([0, null, 1, null].map((i) => () => this.open.set(i)));
  }
}

/** The sunken selection slides from row to row. */
@Component({
  selector: 'sc-list-preview',
  imports: [RubyList, RubyListItem, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-list>
      @for (n of rows; track n.title; let i = $index) {
        <button
          rubyListItem
          [selected]="selected() === i"
          (click)="selected.set(i)"
          ><ruby-icon
            rubyLead
            [icon]="n.icon"
          />{{ n.title }}<span rubyMeta>{{ n.count }}</span></button
        >
      }
    </ruby-list>
  `,
  styles: ':host { width: min(100%, 240px); font-size: 13px; }',
})
export class ListPreview {
  protected readonly rows = [
    { title: 'Inbox', icon: rubyInbox, count: 12 },
    { title: 'Starred', icon: rubyStar, count: 3 },
    { title: 'Sent', icon: rubySend, count: 48 },
    { title: 'Drafts', icon: rubyFileText, count: 2 },
  ];
  protected readonly selected = signal(0);

  constructor() {
    previewLoop([0, 1, 3, 2].map((i) => () => this.selected.set(i)));
  }
}

/** Label and value rows in a well; the plan changes and the values follow. */
@Component({
  selector: 'sc-description-list-preview',
  imports: [RubyDescriptionList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-description-list>
      @for (p of plans[plan()]; track p.k) {
        <div
          ><dt>{{ p.k }}</dt
          ><dd>{{ p.v }}</dd></div
        >
      }
    </ruby-description-list>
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

/** Rows get picked one after another; neighbouring picks fuse into one shape. */
@Component({
  selector: 'sc-selectable-list-preview',
  imports: [RubyListbox, RubyOption],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-listbox
      bare
      mode="multiple"
      [(value)]="picked"
      aria-label="Files"
    >
      @for (f of files; track f.id) {
        <div
          rubyOption
          [value]="f.id"
          >{{ f.name }}<span rubyMeta>{{ f.size }}</span></div
        >
      }
    </ruby-listbox>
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
    previewLoop(
      [['b'], ['b', 'c'], ['a', 'b', 'c'], ['a', 'd'], []].map((v) => () => this.picked.set(v)),
    );
  }
}

/** Ten thousand log rows scroll by under the fading edges; only a few are ever in the DOM. */
@Component({
  selector: 'sc-virtual-list-preview',
  imports: [RubyVirtualList, RubyVirtualItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-virtual-list
      [items]="logs"
      [itemSize]="30"
    >
      <ng-template
        rubyVirtualItem
        let-log
      >
        <span class="no">{{ log.id }}</span>
        <span
          class="lvl"
          [attr.data-level]="log.level"
          >{{ log.level }}</span
        >
        <span class="msg">{{ log.message }}</span>
      </ng-template>
    </ruby-virtual-list>
  `,
  styles: `
    :host {
      width: 100%;
      --vlist-h: 180px;
      font-size: 12px;
      font-variant-numeric: tabular-nums;
    }
    .no {
      width: 5ch;
      color: var(--fg-3);
      text-align: right;
    }
    .lvl {
      width: 4ch;
      color: var(--fg-3);
    }
    .lvl[data-level='warn'] {
      color: var(--warning-fg);
    }
    .msg {
      min-width: 0;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  `,
})
export class VirtualListPreview {
  private readonly messages = [
    'GET /users',
    'cache miss',
    'POST /deploy',
    'slow query',
    'GET /health',
  ];
  protected readonly logs = Array.from({ length: 10000 }, (_, i) => ({
    id: i + 1,
    level: i % 7 === 3 ? 'warn' : 'info',
    message: this.messages[i % this.messages.length],
  }));
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    const scroll = (top: number) => () =>
      this.host.querySelector('.ruby-vlist-viewport')?.scrollTo({ top, behavior: 'smooth' });
    previewLoop([scroll(0), scroll(240), scroll(600), scroll(1200)]);
  }
}

@Component({
  selector: 'sc-tree-preview',
  imports: [RubyTree],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-tree
    [nodes]="files"
    aria-label="Files"
  />`,
  styles:
    ':host { width: min(100%, 240px); align-self: start; max-height: 100%; overflow: auto; font-size: 13px; }',
})
export class TreePreview {
  protected readonly files: RubyTreeNode[] = [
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
}

/** Tasks swap places as their priority changes. */
@Component({
  selector: 'sc-sortable-list-preview',
  imports: [RubySortableList, RubySortableItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-sortable-list
      [(items)]="tasks"
      [label]="title"
    >
      <ng-template
        rubySortableItem
        let-t
        ><span class="row"
          >{{ t.title }}<span class="due">{{ t.due }}</span></span
        ></ng-template
      >
    </ruby-sortable-list>
  `,
  styles: `
    :host {
      width: min(100%, 250px);
      font-size: 13px;
    }
    .row {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      width: 100%;
    }
    .due {
      color: var(--fg-3);
    }
  `,
})
export class SortableListPreview {
  private readonly all = [
    { title: 'Write release notes', due: 'Mon' },
    { title: 'Fix the toast stack', due: 'Tue' },
    { title: 'Ship the notch card', due: 'Fri' },
  ];
  protected readonly tasks = signal(this.all);

  constructor() {
    const order =
      (...i: number[]) =>
      () =>
        this.tasks.set(i.map((n) => this.all[n]));
    previewLoop([order(0, 1, 2), order(2, 0, 1), order(2, 1, 0)]);
  }
  protected readonly title = (t: { title: string }): string => t.title;
}
