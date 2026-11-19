import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, input } from '@angular/core';

let uid = 0;

/**
 * - `stack`: legend and hint above the fields.
 * - `columns`: legend and hint in a left column, fields on the right (settings pages).
 * - `grid`: like `stack`, with the fields flowing into two columns when there is room.
 */
export type RuFieldsetVariant = 'stack' | 'columns' | 'grid';

/**
 * Groups related fields under a legend. No border or surface: spacing and type only. `disabled`
 * disables every control inside (native fieldset behaviour).
 *
 *   <ru-fieldset legend="Profile" hint="Shown on your public page.">
 *     <ru-form-field>…</ru-form-field>
 *     <ru-form-field>…</ru-form-field>
 *   </ru-fieldset>
 */
@Component({
  selector: 'ru-fieldset',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-fieldset-host', '[attr.data-variant]': 'variant()' },
  template: `
    <fieldset class="ru-fieldset" [disabled]="disabled()" [attr.aria-describedby]="hint() ? hintId : null">
      <legend class="ru-fieldset-legend">{{ legend() }}</legend>
      <div class="ru-fieldset-head" aria-hidden="true">
        <span class="ru-fieldset-title">{{ legend() }}</span>
        @if (hint()) {
          <p class="ru-fieldset-hint">{{ hint() }}</p>
        }
      </div>
      @if (hint()) {
        <p class="ru-fieldset-hint-sr" [id]="hintId">{{ hint() }}</p>
      }
      <div class="ru-fieldset-body"><ng-content /></div>
    </fieldset>
  `,
  styleUrl: './fieldset.scss',
})
export class RuFieldset {
  readonly legend = input.required<string>();
  readonly hint = input<string>();
  readonly variant = input<RuFieldsetVariant>('stack');
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly hintId = `ru-fieldset-hint-${++uid}`;
}
