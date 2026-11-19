import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuIcon, RuTopBar, RuTopBarVariant, ruBell, ruSearch } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-nav-top-bar-page',
  imports: [SC_KIT, RuTopBar, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Top bar" lede="Sticky, frosted, and out of the way while you scroll down.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <div #scroller class="screen">
              <ru-top-bar [variant]="v.variant" [scrollTarget]="scroller" title="Inbox">
                @if (v.variant !== 'title') {
                  <span class="brand"><i></i>Acme</span>
                }
                <span class="grow"></span>
                <button class="icon" aria-label="Search"><ru-icon [icon]="ruSearch" /></button>
                <button class="icon" aria-label="Notifications"><ru-icon [icon]="ruBell" /></button>
              </ru-top-bar>
              <ul>
                @for (r of rows; track r) {
                  <li><b>Thread {{ r }}</b><span>Short preview of the message.</span></li>
                }
              </ul>
            </div>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .screen {
      width: 100%;
      height: 380px;
      overflow: auto;
      border-radius: 16px;
      background: var(--page);
      box-shadow: inset 0 0 0 1px var(--row-line);
      overscroll-behavior: contain;
    }
    .brand { display: inline-flex; align-items: center; gap: 8px; font-weight: 650; font-size: 14px; }
    .brand i { width: 18px; height: 18px; border-radius: 6px; background: linear-gradient(var(--pri-top), var(--pri-bot)); }
    .grow { flex: 1; }
    .icon { display: grid; place-items: center; width: 34px; height: 34px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--fg-2); font-size: 17px; cursor: pointer; }
    .icon:hover { background: var(--hover-fill); color: var(--fg); }
    ul { margin: 0; padding: 4px 16px 16px; list-style: none; }
    li { display: grid; gap: 2px; padding: 12px 0; border-top: 1px solid var(--row-line); font-size: 13px; }
    li span { color: var(--fg-3); }
  `,
})
export class NavTopBarPage {
  protected readonly ruSearch = ruSearch;
  protected readonly ruBell = ruBell;
  protected readonly rows = Array.from({ length: 18 }, (_, i) => i + 1);
  protected readonly versions: { name: string; label: string; variant: RuTopBarVariant }[] = [
    { name: 'A', label: 'Frosted bar', variant: 'glass' },
    { name: 'B', label: 'Floating pill', variant: 'float' },
    { name: 'C', label: 'Large title', variant: 'title' },
  ];
}
