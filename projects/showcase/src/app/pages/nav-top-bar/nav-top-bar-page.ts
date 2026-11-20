import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuIconButton, RuTopBar, ruBell, ruSearch } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-nav-top-bar-page',
  imports: [SC_KIT, RuTopBar, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Top bar" lede="A floating pill that gets out of the way while you scroll down.">
      @for (d of demos; track d.title) {
        <sc-section [title]="d.title">
          <div #scroller class="screen">
            <ru-top-bar [scrollTarget]="scroller" [hideOnScroll]="d.hide">
              <span class="brand"><i></i>Acme</span>
              <span class="grow"></span>
              <button ruIconButton round [icon]="ruSearch" aria-label="Search"></button>
              <button ruIconButton round [icon]="ruBell" aria-label="Notifications"></button>
            </ru-top-bar>
            <ul>
              @for (r of rows; track r) {
                <li><b>Thread {{ r }}</b><span>Short preview of the message.</span></li>
              }
            </ul>
          </div>
        </sc-section>
      }
    </sc-page>
  `,
  styles: `
    sc-section { max-width: 560px; }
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
    ul { margin: 0; padding: 4px 16px 16px; list-style: none; }
    li { display: grid; gap: 2px; padding: 12px 0; border-top: 1px solid var(--row-line); font-size: 13px; }
    li span { color: var(--fg-3); }
  `,
})
export class NavTopBarPage {
  protected readonly ruSearch = ruSearch;
  protected readonly ruBell = ruBell;
  protected readonly rows = Array.from({ length: 18 }, (_, i) => i + 1);
  protected readonly demos = [
    { title: 'Hides while you scroll down', hide: true },
    { title: 'Always shown', hide: false },
  ];
}
