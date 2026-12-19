import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyFab } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { rubyPencil, rubyPlus } from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '@showcase/kit/kit';

@Component({
  selector: 'sc-act-fab-page',
  imports: [SC_KIT, RubyFab, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Floating action button"
      lede="Scroll the feed down to fold it to a circle, or toggle tucked directly."
    >
      <sc-section title="Folds to its icon on scroll down">
        <div class="col">
          <div class="phone">
            <div
              class="feed"
              #feed
            >
              @for (p of posts; track p) {
                <div class="post"></div>
              }
            </div>
            <button
              rubyFab
              [icon]="pencil"
              [scrollTarget]="feed"
              >Compose</button
            >
          </div>
        </div>
      </sc-section>

      <sc-section title="Icon only">
        <ng-container *rubyLazy>
          <div class="inline-stage">
            <button
              rubyFab
              class="static-fab"
              [icon]="plus"
              aria-label="New"
            ></button>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <div class="inline-stage">
            <button
              rubyFab
              class="static-fab"
              [icon]="pencil"
              disabled
              >Compose</button
            >
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ tucked: tucked(), disabled: disabled() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="tucked">Tucked</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <div
            class="inline-stage"
            #stage
          >
            <button
              rubyFab
              class="static-fab"
              [icon]="pencil"
              [scrollTarget]="stage"
              [(tucked)]="tucked"
              [disabled]="disabled()"
              >Compose</button
            >
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }
    .phone {
      position: relative;
      width: 260px;
      max-width: 100%;
      height: 380px;
      overflow: hidden;
      border-radius: 28px;
      background: var(--g0-top);
      box-shadow: inset 0 0 0 1px var(--row-line);
    }
    .feed {
      height: 100%;
      overflow-y: auto;
      padding: 14px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      gap: 10px;
      scrollbar-width: none;
    }
    .post {
      flex: none;
      height: 84px;
      border-radius: 16px;
      background: var(--n1-top);
      box-shadow: inset 0 0 0 1px var(--n1-ring);
    }
    .phone .ruby-fab.ruby-btn {
      position: absolute;
      right: 16px;
      bottom: 16px;
    }
    .inline-stage {
      display: flex;
      align-items: center;
      min-height: 60px;
    }
    /* In flow, but still the containing block of its shape layer. */
    .static-fab.ruby-fab.ruby-btn {
      position: relative;
      right: auto;
      bottom: auto;
    }
  `,
})
export class ActFabPage {
  protected readonly pencil = rubyPencil;
  protected readonly plus = rubyPlus;
  protected readonly posts = Array.from({ length: 14 }, (_, i) => i);
  protected readonly tucked = signal(false);
  protected readonly disabled = signal(false);
}
