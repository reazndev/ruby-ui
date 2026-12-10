import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, computed, inject, input, viewChildren } from '@angular/core';
import { NgpListbox, NgpListboxOption, injectListboxState } from 'ng-primitives/listbox';
import { RuShape } from '../foundations/shape';
import { RuPickOption } from './option';
import { RuOptionContent, RuOptionList } from './option-list';

/**
 * - `raised`: a +1 thumb in a −1 well, like a vertical segmented control.
 * - `pill`: a soft fill that springs between rows, on a +1 card.
 */
export type RuListboxLook = 'raised' | 'pill';

/**
 * A list to pick one or several options from, on ng-primitives listbox (arrows, Home/End,
 * type-ahead, Enter/Space, aria-activedescendant). One highlight springs between rows and follows
 * the pointer to the nearest row.
 *
 *   <ru-listbox [options]="people" [(value)]="picked" aria-label="Assignee" />
 *   <ru-listbox mode="multiple" look="pill" [options]="labels" [(value)]="labels" />
 *
 * `value` is always an array, like the primitive's. With `mode="multiple"` each row shows a box.
 */
@Component({
  selector: 'ru-listbox',
  imports: [NgpListboxOption, RuOptionList, RuOptionContent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    {
      directive: NgpListbox,
      inputs: [
        'id',
        'ngpListboxValue: value',
        'ngpListboxMode: mode',
        'ngpListboxDisabled: disabled',
        'ngpListboxCompareWith: compareWith',
      ],
      outputs: ['ngpListboxValueChange: valueChange'],
    },
    RuShape,
  ],
  host: {
    class: 'ru-listbox',
    '[attr.data-look]': 'look()',
    '[attr.data-layer]': 'bare() ? null : look() === "raised" ? -1 : 1',
    '[attr.data-bare]': 'bare() ? "" : null',
  },
  template: `
    <ru-option-list [look]="look()" [quiet]="!state().isFocused()" [active]="state().activeDescendantManager.id()" [rest]="rest()" (activate)="activate($event)">
      @for (o of options(); track o.value) {
        <div class="ru-option" ngpListboxOption [ngpListboxOptionValue]="o.value" [ngpListboxOptionDisabled]="!!o.disabled" #opt="ngpListboxOption" [attr.aria-selected]="opt.selected() ? 'true' : 'false'">
          <ru-option-content [option]="o" [selected]="opt.selected()" [mark]="multiple() ? 'box' : 'check'" />
        </div>
      }
    </ru-option-list>
  `,
  styleUrl: './listbox.scss',
})
export class RuListbox<T> {
  readonly options = input.required<readonly RuPickOption<T>[]>();
  readonly look = input<RuListboxLook>('raised');
  /** No surface of its own, for a listbox inside another surface. */
  readonly bare = input(false, { transform: booleanAttribute });

  protected readonly state = injectListboxState<T>();
  private readonly listbox = inject<NgpListbox<T>>(NgpListbox);
  protected readonly multiple = computed(() => this.listbox.mode() === 'multiple');
  private readonly rows = viewChildren(NgpListboxOption);
  /** The raised thumb marks the picked row while the list is idle, like a vertical segmented control. */
  protected readonly rest = computed(() =>
    this.look() === 'raised' && !this.multiple() ? (this.rows().find((o) => o.selected())?.id() ?? null) : null,
  );

  protected activate(id: string): void {
    this.state().activeDescendantManager.activateById(id, { origin: 'pointer', scroll: false });
  }
}
