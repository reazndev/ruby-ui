import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';

let uid = 0;

/**
 * Groups related fields under a legend. No border or surface: spacing and type only. `disabled`
 * disables every control inside (native fieldset behaviour).
 *
 *   <ruby-fieldset legend="Profile" hint="Shown on your public page.">
 *     <ruby-form-field>…</ruby-form-field>
 *     <ruby-form-field>…</ruby-form-field>
 *   </ruby-fieldset>
 */
@Component({
  selector: 'ruby-fieldset',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-fieldset-host' },
  template: `
    <fieldset
      class="ruby-fieldset"
      [disabled]="disabled()"
      [attr.aria-describedby]="hint() ? hintId : null"
    >
      <legend class="ruby-fieldset-legend">{{ legend() }}</legend>
      <div
        class="ruby-fieldset-head"
        aria-hidden="true"
      >
        <span class="ruby-fieldset-title">{{ legend() }}</span>
        @if (hint()) {
          <p class="ruby-fieldset-hint">{{ hint() }}</p>
        }
      </div>
      @if (hint()) {
        <p
          class="ruby-fieldset-hint-sr"
          [id]="hintId"
          >{{ hint() }}</p
        >
      }
      <div class="ruby-fieldset-body"><ng-content /></div>
    </fieldset>
  `,
  styleUrl: './fieldset.scss',
})
export class RubyFieldset {
  readonly legend = input.required<string>();
  readonly hint = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly hintId = `ruby-fieldset-hint-${++uid}`;
}
