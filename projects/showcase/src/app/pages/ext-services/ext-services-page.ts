import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
  type WritableSignal,
} from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { rubyBell, rubyTriangleAlert } from '@reazndev/ruby-ui/icons';
import { RubyAnnouncer, RubyBreakpoints, RubyScrollLock } from '@reazndev/ruby-ui/services';
import { SC_KIT } from '@showcase/kit/kit';

/** What the screen reader reads, and how often: the CDK live region the announcer writes to. */
function liveRegion() {
  const text = signal('');
  const reads = signal(0);
  const destroyRef = inject(DestroyRef);
  afterNextRender(() => {
    const observer = new MutationObserver(() => {
      const now = document.querySelector('.cdk-live-announcer-element')?.textContent ?? '';
      if (now !== '' && now !== text()) {
        reads.update((n) => n + 1);
      }
      text.set(now);
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    destroyRef.onDestroy(() => observer.disconnect());
  });
  return { text, reads };
}

@Component({
  selector: 'sc-ext-services-page',
  imports: [SC_KIT, RubyButton, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Services"
      lede="Announcer, breakpoints and scroll lock."
    >
      <sc-section title="Announcer">
        <div class="row">
          <button
            rubyButton
            [icon]="bell"
            (click)="say('polite')"
            >Polite</button
          >
          <button
            rubyButton
            variant="primary"
            [icon]="alert"
            (click)="say('assertive')"
            >Assertive</button
          >
        </div>
        <p class="read">
          <span class="key">Reads</span> {{ live.text() || '—' }} <span class="key">Pressed</span>
          {{ pressed() }} <span class="key">Read out</span> {{ live.reads() }}
        </p>
      </sc-section>

      <sc-section title="Breakpoints">
        <ng-container *rubyLazy>
          <dl class="facts">
            @for (f of facts(); track f.name) {
              <div [class.on]="f.on">
                <dt>{{ f.name }}</dt>
                <dd>{{ f.value }}</dd>
              </div>
            }
          </dl>
        </ng-container>
      </sc-section>

      <sc-section title="Scroll lock">
        <div
          *rubyLazy
          class="controls"
        >
          <label class="lock"
            ><ruby-switch
              [checked]="!!first()"
              (checkedChange)="hold(first, $event)"
            />
            Sheet</label
          >
          <label class="lock"
            ><ruby-switch
              [checked]="!!second()"
              (checkedChange)="hold(second, $event)"
            />
            Dialog</label
          >
        </div>
        <ng-container *rubyLazy>
          <div class="row">
            <span
              class="state"
              [class.on]="lock.locked()"
              >{{ lock.locked() ? 'Page locked' : 'Page scrolls' }}</span
            >
          </div>
        </ng-container>
      </sc-section>
      <div
        class="tall"
        aria-hidden="true"
      ></div>
    </sc-page>
  `,
  styles: `
    .row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px 16px;
    }
    .read {
      width: min(100%, 20rem);
      margin: 14px 0 0;
      color: var(--fg);
      font-size: 14px;
    }
    .key {
      margin: 0 6px 0 14px;
      color: var(--fg-3);
      font-size: 12px;
    }
    .key:first-child {
      margin-left: 0;
    }
    .facts {
      display: grid;
      width: 100%;
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      gap: 16px 24px;
      margin: 0;
    }
    .facts div {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    dt {
      color: var(--fg-3);
      font-size: 12px;
    }
    dd {
      margin: 0;
      color: var(--fg-2);
      font-size: 20px;
      font-weight: 600;
      letter-spacing: -0.01em;
    }
    .on dd {
      color: var(--fg);
    }
    .lock {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      color: var(--fg-2);
      font-size: 14px;
      cursor: pointer;
    }
    .state {
      color: var(--fg-3);
      font-size: 14px;
    }
    .state.on {
      color: var(--accent-fg);
      font-weight: 600;
    }
    .tall {
      height: 60vh;
    }
  `,
})
export class ExtServicesPage {
  protected readonly bell = rubyBell;
  protected readonly alert = rubyTriangleAlert;
  protected readonly lock = inject(RubyScrollLock);
  protected readonly first = signal<(() => void) | null>(null);
  protected readonly second = signal<(() => void) | null>(null);
  protected readonly live = liveRegion();
  protected readonly pressed = signal(0);

  private readonly announcer = inject(RubyAnnouncer);
  private readonly bp = inject(RubyBreakpoints);

  protected readonly facts = computed(() => [
    { name: 'Mobile', value: this.bp.isMobile() ? 'Yes' : 'No', on: this.bp.isMobile() },
    { name: 'Tablet', value: this.bp.isTablet() ? 'Yes' : 'No', on: this.bp.isTablet() },
    { name: 'Pointer', value: this.bp.pointer() === 'coarse' ? 'Coarse' : 'Fine', on: true },
    { name: 'Hover', value: this.bp.hover() ? 'Yes' : 'No', on: this.bp.hover() },
  ]);

  constructor() {
    inject(DestroyRef).onDestroy(() =>
      [this.first(), this.second()].forEach((release) => release?.()),
    );
  }

  protected say(politeness: 'polite' | 'assertive'): void {
    this.pressed.update((n) => n + 1);
    this.announcer
      .announce(politeness === 'polite' ? 'Saved' : 'Connection lost', politeness)
      .catch(reportError);
  }

  protected hold(slot: WritableSignal<(() => void) | null>, on: boolean): void {
    slot()?.();
    slot.set(on ? this.lock.lock() : null);
  }
}
