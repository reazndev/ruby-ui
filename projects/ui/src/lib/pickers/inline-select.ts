import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { RuShape } from '../foundations/shape';
import { RuIcon } from '../icons/icon';
import { ruChevronDown } from '../icons/icons';
import { RuListbox } from './listbox';
import { RuPickOption, isTypingKey, typeahead } from './option';

let nextId = 0;

/**
 * A select that opens in place: the pill grows into a card that holds the list, with no overlay.
 * For settings rows and narrow screens, where a popup would cover what the choice affects.
 * Built on `ru-listbox`, so the list keeps its keyboard model; Escape or a pick folds it back
 * and returns focus to the trigger. Typing on the closed trigger picks the matching option.
 *
 *   <ru-inline-select [options]="themes" [(value)]="theme" aria-label="Theme" />
 */
@Component({
  selector: 'ru-inline-select',
  imports: [RuListbox, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RuShape],
  host: {
    class: 'ru-inline-select',
    'data-layer': '1',
    'data-paint': 'control',
    '[attr.data-open]': 'open() ? "" : null',
    '(keydown.escape)': 'close(true)',
    '(focusout)': 'leave($event)',
  },
  template: `
    <button
      #trigger
      type="button"
      class="ru-inline-trigger"
      [attr.aria-label]="label()"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="listId"
      (click)="toggle()"
      (keydown)="key($event)"
    >
      @if (selected(); as o) {
        @if (o.icon; as icon) {
          <ru-icon class="ru-select-icon" [icon]="icon" />
        }
        <span class="ru-select-value">{{ o.label }}</span>
      } @else {
        <span class="ru-select-value ru-select-placeholder">{{ placeholder() }}</span>
      }
      <ru-icon class="ru-inline-chevron" [icon]="chevron" />
    </button>
    <div class="ru-inline-body" [inert]="!open()">
      <div class="ru-inline-clip">
        <ru-listbox
          #list
          bare
          [id]="listId"
          [options]="options()"
          [value]="picked()"
          (valueChange)="pick($event)"
          [attr.aria-label]="label()"
        />
      </div>
    </div>
  `,
  styleUrls: ['./inline-select.scss', './select.scss'],
})
export class RuInlineSelect<T> {
  readonly options = input.required<readonly RuPickOption<T>[]>();
  readonly value = model<T | undefined>(undefined);
  readonly placeholder = input('Select');
  /** Accessible name of the trigger and the list. */
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });

  protected readonly open = signal(false);
  protected readonly chevron = ruChevronDown;
  protected readonly listId = `ru-inline-select-${nextId++}`;
  protected readonly selected = computed(() => this.options().find((o) => o.value === this.value()) ?? null);
  protected readonly picked = computed(() => (this.value() === undefined ? [] : [this.value() as T]));

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly list = viewChild.required(RuListbox, { read: ElementRef });
  private readonly jump = typeahead(this.options, this.value);

  protected toggle(): void {
    if (this.open()) this.close(false);
    else this.show();
  }

  protected key(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.show();
    } else if (isTypingKey(event) && !this.open()) {
      const match = this.jump(event.key);
      if (match) this.value.set(match.value);
    }
  }

  protected pick(values: T[]): void {
    this.value.set(values[0]);
    this.close(true);
  }

  protected close(refocus: boolean): void {
    if (!this.open()) return;
    this.open.set(false);
    if (refocus) this.trigger().nativeElement.focus();
  }

  /** Clicking or tabbing away folds the list. */
  protected leave(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !this.host.contains(next)) this.close(false);
  }

  private show(): void {
    this.open.set(true);
    this.list().nativeElement.focus();
  }
}
