import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  effect,
  inject,
  input,
  model,
  untracked,
  viewChild,
} from '@angular/core';
import { ngpSwitch, provideSwitchState } from 'ng-primitives/switch';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuIcon } from '../icons/icon';
import { ruCheck, ruX } from '../icons/icons';
import { RuFormControl, provideValueAccessor } from './form-control';
import { nameFromWrappingLabel } from './wrapping-label';
import { liquidStretch } from './stretch';

/**
 * - `pill`: the sketch switch. The track turns ruby; the knob stretches on press.
 * - `icon`: a larger knob holding an icon that morphs from a cross to a check.
 * - `liquid`: a wide track; ruby liquid fills behind the knob, which stretches as it travels.
 */
export type RuSwitchLook = 'pill' | 'icon' | 'liquid';

/**
 * An on/off switch. Text content is the label, placed before the track:
 *
 *   <ru-switch [(checked)]="autoDeploy">Auto-deploy</ru-switch>
 *   <ru-switch look="liquid" formControlName="sync" aria-label="Sync" />
 *
 * Track −1, knob +1, on = ruby. Works with signal forms (`checked` model), reactive and template
 * forms. Behaviour, keyboard and ARIA come from ng-primitives' switch.
 */
@Component({
  selector: 'ru-switch',
  imports: [RuShape, RuLayer, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideSwitchState({ inherit: false }), provideValueAccessor(() => RuSwitch)],
  host: { class: 'ru-switch', '[attr.data-look]': 'look()' },
  template: `
    <span class="label"><ng-content /></span>
    <span class="track" ruShape ruLayer="-1">
      @if (look() === 'liquid') {
        <span class="flow" ruShape ruLayer="1" ruPaint="primary"></span>
      }
      <span #knob class="knob" ruShape ruLayer="1" ruPaint="control">
        @if (look() === 'icon') {
          <ru-icon class="glyph" [icon]="checked() ? check : cross" morph="spring" />
        }
      </span>
    </span>
  `,
  styleUrl: './switch.scss',
})
export class RuSwitch extends RuFormControl<boolean> {
  readonly checked = model(false);
  readonly required = input(false, { transform: booleanAttribute });
  readonly look = input<RuSwitchLook>('pill');

  protected readonly control = this.checked;
  protected readonly empty = false;
  protected readonly check = ruCheck;
  protected readonly cross = ruX;

  private readonly motion = inject(RuMotion);
  private readonly knob = viewChild.required<ElementRef<HTMLElement>>('knob');

  constructor() {
    super();
    nameFromWrappingLabel();
    ngpSwitch({
      checked: this.checked,
      disabled: this.isDisabled,
      required: this.required,
      onCheckedChange: (value) => this.commit(value),
    });

    // The liquid knob stretches toward where it is going and blurs along the way.
    let first = true;
    effect(() => {
      const on = this.checked();
      if (first) return void (first = false);
      untracked(() => this.look() === 'liquid' && this.stretch(on));
    });
  }

  private stretch(on: boolean): void {
    liquidStretch(this.knob().nativeElement, on ? 1 : -1, this.motion.ms(RU_DURATION.move));
  }
}
