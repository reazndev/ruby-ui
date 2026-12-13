import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, computed, inject, input, viewChildren } from '@angular/core';
import { NgpListbox, NgpListboxOption, injectListboxState } from 'ng-primitives/listbox';
import { RubyShape } from '../foundations/shape';
import { RubyPickOption } from './option';
import { RubyOptionContent, RubyOptionList } from './option-list';

/**
 * - `thumb`: a sunken pill in a −1 well; inside the well it sits one step deeper.
 * - `pill`: a soft fill that springs between rows, in a −1 well.
 */
export type RubyListboxLook = 'thumb' | 'pill';

/**
 * A list to pick one or several options from, on ng-primitives listbox (arrows, Home/End,
 * type-ahead, Enter/Space, aria-activedescendant). One highlight springs between rows and follows
 * the pointer to the nearest row.
 *
 *   <ruby-listbox [options]="people" [(value)]="picked" aria-label="Assignee" />
 *   <ruby-listbox mode="multiple" look="pill" [options]="labels" [(value)]="labels" />
 *
 * `value` is always an array, like the primitive's. With `mode="multiple"` each row shows a box.
 */
@Component({
  selector: 'ruby-listbox',
  imports: [NgpListboxOption, RubyOptionList, RubyOptionContent],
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
    RubyShape,
  ],
  host: {
    class: 'ruby-listbox',
    '[attr.data-look]': 'look()',
    '[attr.data-layer]': 'bare() ? null : -1',
    '[attr.data-bare]': 'bare() ? "" : null',
  },
  template: `
    <ruby-option-list
      [look]="look()"
      [multiple]="multiple()"
      [quiet]="!state().isFocused()"
      [active]="state().activeDescendantManager.id()"
      [rest]="rest()"
      (activate)="activate($event)">
      @for (o of options(); track o.value) {
        <div
          class="ruby-option"
          ngpListboxOption
          [ngpListboxOptionValue]="o.value"
          [ngpListboxOptionDisabled]="!!o.disabled"
          #opt="ngpListboxOption"
          [attr.aria-selected]="opt.selected() ? 'true' : 'false'">
          <ruby-option-content [option]="o" [selected]="opt.selected()" />
        </div>
      }
    </ruby-option-list>
  `,
  styleUrl: './listbox.scss',
})
export class RubyListbox<T> {
  readonly options = input.required<readonly RubyPickOption<T>[]>();
  readonly look = input<RubyListboxLook>('thumb');
  /** No surface of its own, for a listbox inside another surface. */
  readonly bare = input(false, { transform: booleanAttribute });

  protected readonly state = injectListboxState<T>();
  private readonly listbox = inject<NgpListbox<T>>(NgpListbox);
  protected readonly multiple = computed(() => this.listbox.mode() === 'multiple');
  private readonly rows = viewChildren(NgpListboxOption);
  /** The sunken pill marks the picked row while the list is idle. */
  protected readonly rest = computed(() =>
    this.look() === 'thumb' && !this.multiple() ? (this.rows().find((o) => o.selected())?.id() ?? null) : null,
  );

  protected activate(id: string): void {
    this.state().activeDescendantManager.activateById(id, { origin: 'pointer', scroll: false });
  }
}
