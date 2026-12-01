import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
  RU_TABS,
  RuBadge,
  RuButton,
  RuEmptyState,
  RuField,
  RuIcon,
  RuInput,
  RuKbd,
  RuLayer,
  RuLayout,
  RuSearch,
  RuShape,
  RuSearchClear,
  RuSegmented,
  RuToggle,
  ruSearch,
} from '@reazndev/ruby-ui';
import { BrowserState, GroupFilter } from './browser-state';
import { LrCommandCard } from './command-card';
import { Mode, commandId } from './model';

/** Every command, searchable, filtered by group, shown as slash or prefix commands. */
@Component({
  selector: 'lr-command-browser',
  imports: [RU_TABS, RuBadge, RuButton, RuEmptyState, RuField, RuIcon, RuInput, RuKbd, RuLayer, RuLayout, RuSearch, RuShape, RuSearchClear, RuSegmented, RuToggle, LrCommandCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="controls">
      <ru-field ruSearch="/" class="search">
        <ru-icon [icon]="searchIcon" />
        <input ruInput type="search" placeholder="Search commands, aliases or permissions" aria-label="Search commands"
          [value]="state.query()" (input)="state.query.set($any($event.target).value)" />
        <button ruSearchClear (click)="state.query.set('')"></button>
        <ru-kbd keys="/" />
      </ru-field>
      <ru-segmented [value]="state.mode()" (valueChange)="setMode($event)" aria-label="Show commands as">
        <button ruToggle="slash"><span class="sig">/</span>Slash</button>
        <button ruToggle="prefix"><span class="sig">-</span>Prefix</button>
      </ru-segmented>
    </div>

    <ru-tabs class="groups" variant="pill" [value]="state.group()" (valueChange)="setGroup($event)">
      <ru-tab-list aria-label="Command groups">
        <button ruTab value="all">All <ru-badge [count]="state.counts().all" /></button>
        @for (g of state.groups; track g.id) {
          <button ruTab [value]="g.id" [disabled]="state.counts()[g.id] === 0">{{ g.label }} <ru-badge [count]="state.counts()[g.id]" /></button>
        }
      </ru-tab-list>
    </ru-tabs>

    <p class="legend">
      <span class="req">&lt;required&gt;</span>&nbsp;&nbsp;<span class="opt">[optional]</span>
      · Click an alias to copy it. Prefix commands use the server's prefix, <code>-</code> by default.
    </p>

    @for (s of state.sections(); track s.module.id) {
      <section class="module" ruLayout [attr.aria-labelledby]="'h-' + s.module.id">
        <h3 [id]="'h-' + s.module.id"><span class="ico" ruShape ruLayer="1" ruPaint="control"><ru-icon [icon]="s.module.icon" /></span>{{ s.module.label }}<span class="n">{{ s.commands.length }}</span></h3>
        <div class="grid">
          @for (c of s.commands; track key(c)) {
            <lr-command-card ruLayout [command]="c" />
          }
        </div>
      </section>
    } @empty {
      <ru-empty-state class="empty" [icon]="searchIcon" [text]="emptyText()">
        <button ruButton size="sm" (click)="reset()">Show all commands</button>
      </ru-empty-state>
    }
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 20px; text-align: start; }
    .controls { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
    .search { flex: 1 1 320px; }
    .sig { font-family: ui-monospace, 'SF Mono', Menlo, monospace; font-weight: 700; color: var(--accent-fg); margin-right: 6px; }
    .groups { align-self: stretch; }
    .groups ru-badge { margin-left: 6px; }
    .legend { margin: -4px 0 0; color: var(--fg-3); font-size: 13px; }
    .legend .req, .legend .opt, .legend code { font-family: ui-monospace, 'SF Mono', Menlo, monospace; }
    .legend .req { color: var(--fg-2); }
    .module { display: flex; flex-direction: column; gap: 14px; margin-top: 8px; }
    h3 { display: flex; align-items: center; gap: 10px; margin: 0; font-size: 17px; font-weight: 650; color: var(--fg); }
    .ico { display: grid; place-items: center; width: 30px; height: 30px; border-radius: var(--r); color: var(--fg-2); }
    .ico ru-icon { font-size: 15px; }
    .n { color: var(--fg-3); font-weight: 500; font-size: 14px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr)); gap: 14px; }
    .empty { margin-top: 24px; }
  `,
})
export class LrCommandBrowser {
  protected readonly state = inject(BrowserState);
  protected readonly searchIcon = ruSearch;
  protected readonly emptyText = computed(() => `No command matches “${this.state.query()}”`);
  protected readonly key = commandId;

  protected setMode(value: Mode | null): void {
    if (value) this.state.mode.set(value);
  }

  protected setGroup(value: unknown): void {
    if (typeof value === 'string') this.state.group.set(value as GroupFilter);
  }

  protected reset(): void {
    this.state.query.set('');
    this.state.group.set('all');
  }
}
