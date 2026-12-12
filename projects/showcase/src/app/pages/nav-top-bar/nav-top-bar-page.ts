import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyIconButton, RubySwitch, RubyTopBar, rubyBell, rubySearch } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-nav-top-bar-page',
  imports: [SC_KIT, RubyTopBar, RubyIconButton, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Top bar" lede="A floating pill that gets out of the way while you scroll down.">
      <sc-section title="Interactive">
        <div class="controls">
          <ruby-switch [(checked)]="hideOnScroll">Hide on scroll</ruby-switch>
        </div>
        <div #scroller class="screen">
          <ruby-top-bar [scrollTarget]="scroller" [hideOnScroll]="hideOnScroll()">
            <span class="brand"><i></i>Ruby Labs</span>
            <span class="grow"></span>
            <button rubyIconButton round [icon]="rubySearch" aria-label="Search"></button>
            <button rubyIconButton round [icon]="rubyBell" aria-label="Notifications"></button>
          </ruby-top-bar>
          <ul>
            @for (r of rows; track r) {
              <li><b>Thread {{ r }}</b><span>Short preview of the message.</span></li>
            }
          </ul>
        </div>
      </sc-section>
      <sc-section title="Always shown">
        <div #scrollerStatic class="screen">
          <ruby-top-bar [scrollTarget]="scrollerStatic" [hideOnScroll]="false">
            <span class="brand"><i></i>Ruby Labs</span>
            <span class="grow"></span>
            <button rubyIconButton round [icon]="rubySearch" aria-label="Search"></button>
            <button rubyIconButton round [icon]="rubyBell" aria-label="Notifications"></button>
          </ruby-top-bar>
          <ul>
            @for (r of rows; track r) {
              <li><b>Thread {{ r }}</b><span>Short preview of the message.</span></li>
            }
          </ul>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    sc-section { max-width: 560px; }
    .controls { display: flex; align-items: center; gap: 14px; width: 100%; }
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
  protected readonly rubySearch = rubySearch;
  protected readonly rubyBell = rubyBell;
  protected readonly hideOnScroll = signal(true);
  protected readonly rows = Array.from({ length: 18 }, (_, i) => i + 1);
}
