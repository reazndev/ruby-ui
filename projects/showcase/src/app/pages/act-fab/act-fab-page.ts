import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuFab, ruPencil } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-fab-page',
  imports: [SC_KIT, RuFab],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Floating action button" lede="Scroll the feed down and back up.">
      <sc-section title="Folds to its icon on scroll down">
        <div class="phone">
          <div class="feed" #feed>
            @for (p of posts; track p) { <div class="post"></div> }
          </div>
          <button ruFab [icon]="pencil" [scrollTarget]="feed">Compose</button>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .phone { position: relative; width: 260px; max-width: 100%; height: 380px; overflow: hidden; border-radius: 28px; background: var(--g0-top); box-shadow: inset 0 0 0 1px var(--row-line); }
    .feed { height: 100%; overflow-y: auto; padding: 14px; box-sizing: border-box; display: flex; flex-direction: column; gap: 10px; scrollbar-width: none; }
    .post { flex: none; height: 84px; border-radius: 16px; background: var(--n1-top); box-shadow: inset 0 0 0 1px var(--n1-ring); }
    .ru-fab.ru-btn { position: absolute; right: 16px; bottom: 16px; }
  `,
})
export class ActFabPage {
  protected readonly pencil = ruPencil;
  protected readonly posts = Array.from({ length: 14 }, (_, i) => i);
}
