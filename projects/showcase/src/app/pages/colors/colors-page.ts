import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RubyShape } from '@reazndev/ruby-ui';
import { SC_KIT } from '@showcase/kit/kit';

const HUES = [
  'gray',
  'ruby',
  'red',
  'pink',
  'orange',
  'amber',
  'yellow',
  'lime',
  'green',
  'teal',
  'cyan',
  'blue',
  'indigo',
  'violet',
  'purple',
];
const STEPS = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
const ROLES = [
  'fg',
  'fg-2',
  'fg-3',
  'accent',
  'accent-fg',
  'focus',
  'selection-bg',
  'page',
  'hover-fill',
  'row-line',
];
const STATUS = [
  { role: 'success', label: 'Saved' },
  { role: 'warning', label: 'Check' },
  { role: 'info', label: 'Note' },
  { role: 'danger', label: 'Failed' },
];

@Component({
  selector: 'sc-colors-page',
  imports: [SC_KIT, RubyShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Colors"
      lede="15 scales in light and dark, the roles built on them, and status colors."
    >
      <sc-section title="Status">
        <div class="status">
          @for (s of status; track s.role) {
            <div class="pair">
              <span
                rubyShape
                class="pill solid"
                [style.--c]="'var(--' + s.role + ')'"
                [style.--on]="'var(--' + s.role + '-on)'"
                >{{ s.label }}</span
              >
              <span
                rubyShape
                class="pill tint"
                [style.--c]="'var(--' + s.role + '-bg)'"
                [style.--on]="'var(--' + s.role + '-fg)'"
                [style.--line]="'var(--' + s.role + '-line)'"
                >{{ s.label }}</span
              >
            </div>
          }
          <div class="pair brand">
            <span
              rubyShape
              class="pill solid"
              style="--c: var(--accent); --on: var(--pri-fg)"
              >Brand</span
            >
            <span
              rubyShape
              class="pill solid"
              style="--c: var(--danger); --on: var(--danger-on)"
              >Danger</span
            >
          </div>
        </div>
      </sc-section>

      <sc-section title="Scales">
        <ng-container *rubyLazy>
          <div class="scales">
            <span></span>
            @for (step of steps; track step) {
              <span class="step">{{ step }}</span>
            }
            @for (hue of hues; track hue) {
              <span class="hue">{{ hue }}</span>
              @for (step of steps; track step) {
                <i
                  class="sw"
                  [style.background]="'var(--' + hue + '-' + step + ')'"
                  [title]="'--' + hue + '-' + step"
                ></i>
              }
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Roles">
        <ng-container *rubyLazy>
          <div class="roles">
            @for (role of roles; track role) {
              <div class="role"
                ><i
                  class="sw"
                  [style.background]="'var(--' + role + ')'"
                ></i
                ><code>--{{ role }}</code></div
              >
            }
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .scales {
      display: grid;
      grid-template-columns: 56px repeat(10, minmax(0, 1fr));
      gap: 4px;
      width: 100%;
      font-size: 11px;
      color: var(--fg-3);
    }
    .step {
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .hue {
      align-self: center;
      color: var(--fg-2);
      text-transform: capitalize;
    }
    .sw {
      display: block;
      height: 28px;
      border-radius: 7px;
      box-shadow: inset 0 0 0 1px var(--row-line);
    }

    .roles {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 10px;
      width: 100%;
    }
    .role {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 12px;
      color: var(--fg-2);
    }
    .role .sw {
      width: 32px;
      flex: none;
    }

    .status {
      display: grid;
      gap: 10px;
      justify-items: center;
    }
    .pair {
      display: flex;
      gap: 8px;
    }
    .brand {
      margin-top: 6px;
    }
    .pill {
      display: inline-flex;
      align-items: center;
      height: 28px;
      padding: 0 12px;
      border-radius: var(--r);
      font-size: 13px;
      font-weight: 600;
      color: var(--on);
      --s-top: color-mix(in oklab, var(--c), #fff calc(var(--grad) * 14%));
      --s-bot: var(--c);
      --s-ring: color-mix(in oklab, var(--c), #000 18%);
      --s-hl: rgb(255 255 255 / calc(0.25 * var(--hl)));
      --s-drop: drop-shadow(0 1px 1px rgb(var(--ink) / calc(0.12 * var(--depth))));
    }
    .tint {
      --s-top: var(--c);
      --s-bot: var(--c);
      --s-ring: var(--line);
      --s-hl: transparent;
      --s-drop: drop-shadow(0 0 0 transparent);
    }
  `,
})
export class ColorsPage {
  protected readonly hues = HUES;
  protected readonly steps = STEPS;
  protected readonly roles = ROLES;
  protected readonly status = STATUS;
}
