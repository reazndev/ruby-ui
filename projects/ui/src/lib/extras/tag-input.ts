import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  untracked,
  viewChild,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { NgpCombobox } from 'ng-primitives/combobox';

import { provideValueAccessor } from '../choice/form-control';
import { RubyChip } from '../display/chip';
import { RubyLayout } from '../effects/layout';
import { itemAt } from '../foundations/indexed';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION } from '../foundations/motion/motion';
import { requireElement } from '../foundations/targets';
import { rubyPlus } from '../icons/icons';
import { comboValue, optionValue, RUBY_COMBO_IMPORTS, RubyChipField } from '../pickers/combo-parts';
import { rankOptions, type RubyPickOption } from '../pickers/option';
import { RubyAnnouncer } from '../services/announcer';
import { injectRubyLabels } from '../services/labels';

/** Characters that end a tag when typed or pasted. */
const SEPARATORS = /[,;\n\t]+/;

const same = (a: string, b: string) =>
  a.localeCompare(b, undefined, { sensitivity: 'accent' }) === 0;

/**
 * A field that turns entries into removable chips, on ng-primitives combobox. The chips sit in the
 * field before the text, and the field grows a row at a time to fit them. Enter or a comma adds
 * what was typed, Backspace in an empty field removes the last chip, and a pasted list splits on
 * commas, semicolons, tabs and new lines. With `suggestions`, a list narrows as you type; Enter
 * takes the best match and a comma always takes the text as typed. Adding a tag that is already
 * there nudges the existing chip instead. Chips scale in, glide (rubyLayout) and play out; the text entry moves with them at once.
 *
 *   <ruby-tag-input [(value)]="tags" [suggestions]="known" placeholder="Add tag" aria-label="Tags" />
 *   <ruby-tag-input formControlName="tags" aria-label="Tags" />
 */
@Component({
  selector: 'ruby-tag-input',
  imports: [RUBY_COMBO_IMPORTS, RubyChip, RubyLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideValueAccessor(() => RubyTagInput)],
  host: { class: 'ruby-tag-input' },
  template: `
    <ruby-field
      #field
      ngpCombobox
      #cb="ngpCombobox"
      ngpComboboxMultiple
      [ngpComboboxValue]="primitiveValue()"
      (ngpComboboxValueChange)="picked($event)"
      [ngpComboboxDisabled]="isDisabled()"
      [ngpComboboxDropdownPlacement]="placement()"
    >
      <div
        #track
        class="ruby-chip-track ruby-tag-track"
      >
        @for (tag of value(); track tag) {
          <ruby-chip
            rubyLayout
            variant="sunken"
            [removable]="!isDisabled()"
            [removeLabel]="labels.removeItem(tag)"
            (removed)="drop(tag)"
            animate.enter="ruby-chip-in"
            (animate.leave)="fold($event)"
            >{{ tag }}</ruby-chip
          >
        }
        <!-- No rubyLayout: the caret must land with the new chip, and a folding chip already
             carries the input along through layout. A glide hid the caret until it settled. -->
        <input
          #input
          ngpComboboxInput
          class="ruby-input"
          enterkeyhint="enter"
          [value]="query()"
          [placeholder]="value().length ? '' : placeholder()"
          [attr.aria-label]="label()"
          [attr.aria-required]="formRequired()"
          [attr.aria-invalid]="showInvalid() || null"
          (input)="typed($event)"
          (paste)="pasted($event)"
          (click)="suggestions().length && cb.openDropdown()"
          (keydown.enter)="enter($event, cb)"
          (keydown.backspace)="back()"
        />
      </div>

      <div
        *ngpComboboxPortal
        ngpComboboxDropdown
        [rubyPickFloat]="fieldEl().nativeElement"
      >
        @if (shown().length) {
          <div
            rubyComboPanel
            [rubyShape]="cup"
            rubyLayer="-2"
            [combo]="cb"
            [rows]="shown()"
            [query]="query()"
          ></div>
        }
      </div>
    </ruby-field>
  `,
  styleUrls: [
    './tag-input.scss',
    '../pickers/combobox.scss',
    '../pickers/pick-panel.scss',
    '../pickers/multi-select.scss',
  ],
})
export class RubyTagInput extends RubyChipField<string> {
  protected readonly labels = injectRubyLabels();
  readonly value = model<string[]>([]);
  protected readonly primitiveValue = computed(() => this.value().map(comboValue));
  protected readonly control = this.value;
  /** Known tags offered while typing. Tags already added are left out. */
  readonly suggestions = input<readonly string[]>([]);
  readonly placeholder = input(this.labels.tagPlaceholder);

  /** The matching suggestions, best first, then the typed text as a new tag. */
  protected readonly shown = computed<Array<RubyPickOption<string>>>(() => {
    const tags = this.value();
    const q = this.query().trim();
    const known = rankOptions(
      this.suggestions()
        .filter((s) => !tags.some((t) => same(t, s)))
        .map((s) => ({ value: s, label: s })),
      q,
    );
    const isNew = q !== '' && !tags.some((t) => same(t, q)) && !known.some((o) => same(o.value, q));
    return Boolean(isNew) && this.suggestions().length > 0
      ? [...known, { value: q, label: q, icon: rubyPlus, hint: this.labels.tagNew }]
      : known;
  });

  private readonly combobox = viewChild.required(NgpCombobox);
  private readonly inputEl = viewChild.required<unknown, ElementRef<HTMLInputElement>>('input', {
    read: ElementRef,
  });
  private readonly chipEls = viewChildren<unknown, ElementRef<HTMLElement>>(RubyChip, {
    read: ElementRef<HTMLElement>,
  });
  private readonly announcer = inject(RubyAnnouncer);

  constructor() {
    super();
    // While typing, the best match is active so Enter takes it; with nothing to offer, the list closes.
    afterRenderEffect(() => {
      const shown = this.shown();
      const q = this.query();
      untracked(() => {
        const cb = this.combobox();
        if (!cb.open()) {
          return;
        }
        if (shown.length === 0) {
          cb.closeDropdown();
        } else if (q !== '') {
          cb.activeDescendantManager.first({ origin: 'keyboard' });
        }
      });
    });
  }

  /** Adds each tag, skipping blanks. A tag that is already there gets a nudge instead. */
  add(...raw: string[]): void {
    this.append(raw);
  }

  private append(raw: string[]): void {
    if (this.isDisabled()) {
      return;
    }
    const key = (tag: string) => tag.normalize().toLocaleLowerCase();
    const current = this.value();
    const seen = new Map(current.map((tag, i) => [key(tag), i]));
    const added: string[] = [];
    for (const tag of raw.map((t) => t.trim()).filter(Boolean)) {
      const id = key(tag);
      const at = seen.get(id);
      if (at !== undefined) {
        if (raw.length === 1) {
          this.nudge(at);
        }
        continue;
      }
      seen.set(id, seen.size);
      added.push(tag);
    }
    if (added.length === 0) {
      return;
    }
    this.commit([...current, ...added]);
    this.announcer
      .polite(
        added.length === 1 ? this.labels.tagAdded(added[0]) : this.labels.tagsAdded(added.length),
      )
      .catch((error: unknown) => reportError(error));
  }

  protected override drop(tag: string): void {
    if (this.isDisabled()) {
      return;
    }
    super.drop(tag);
    this.announcer
      .polite(this.labels.tagRemoved(tag))
      .catch((error: unknown) => reportError(error));
  }

  /** A comma (typed, or from a phone keyboard that sends no key name) ends the tag before it. */
  protected typed(event: Event): void {
    const input = requireElement(event.target, HTMLInputElement);
    const parts = input.value.split(SEPARATORS);
    const rest = parts.pop() ?? '';
    if (parts.length > 0) {
      this.append(parts);
      input.value = rest;
    }
    this.query.set(rest);
  }

  protected pasted(event: ClipboardEvent): void {
    const text = event.clipboardData?.getData('text') ?? '';
    if (!SEPARATORS.test(text)) {
      return;
    }
    event.preventDefault();
    this.append((this.query() + text).split(SEPARATORS));
    this.clearQuery();
  }

  /** A pick from the list (Enter on the active option, or a click). */
  protected picked(next: string[]): void {
    this.append(next.map(optionValue).filter((t) => !this.value().includes(t)));
    this.clearQuery();
  }

  /** Enter with no active option adds the text as typed; otherwise the combobox picks it. */
  protected enter(event: Event, cb: NgpCombobox): void {
    if (cb.open() && Boolean(cb.activeDescendantManager.id())) {
      return;
    }
    event.preventDefault();
    this.add(this.query());
    this.clearQuery();
  }

  private clearQuery(): void {
    this.query.set('');
    this.inputEl().nativeElement.value = '';
  }

  /** Highlight the existing chip when a tag repeats. */
  private nudge(index: number): void {
    const el = itemAt(this.chipEls(), index)?.nativeElement;
    if (!el || this.motion.instant()) {
      return;
    }
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    el.animate([{ opacity: 0.5 }, { opacity: 1 }], {
      duration: this.motion.ms(RUBY_DURATION.enter),
      easing: RUBY_EASE.out,
    });
  }
}
