import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  output,
  untracked,
  viewChild,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { type NgpCombobox } from 'ng-primitives/combobox';
import { uniqueId } from 'ng-primitives/utils';

import { provideValueAccessor } from '../choice/form-control';
import { RubyChip } from '../display/chip';
import { RubyLayout } from '../effects/layout';
import { itemAt } from '../foundations/indexed';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION } from '../foundations/motion/motion';
import { RubySmoothCaret } from '../foundations/motion/smooth-caret';
import { requireElement } from '../foundations/targets';
import { rubyPlus } from '../icons/icons';
import { comboValue, optionValue, RUBY_COMBO_IMPORTS, RubyChipField } from '../pickers/combo-parts';
import {
  compareValues,
  optionRows,
  pickedOptions,
  type RubyPickOption,
  sameText,
} from '../pickers/option';
import { RubyAnnouncer } from '../services/announcer';
import { injectLabelOr, injectRubyLabels } from '../services/labels';

/**
 * Why an entry was not added:
 * - `duplicate`: it is already a tag (its chip dims briefly).
 * - `invalid`: `validate` returned false.
 * - `max`: the field already holds `max` tags.
 * - `unknown`: `allowCreate` is off and no suggestion has this label.
 */
export type RubyTagRejectReason = 'duplicate' | 'invalid' | 'max' | 'unknown';

/** An entry the field could not add, with the text the user typed, pasted or picked. */
export interface RubyTagRejection {
  readonly text: string;
  readonly reason: RubyTagRejectReason;
}

/** A known tag: a plain string, or an option whose value is any type. */
export type RubyTagSuggestion<T> = RubyPickOption<T> | (T & string);

const DEFAULT_SEPARATORS: readonly string[] = [',', ';', '\n', '\t'];

const escapeRegExp = (text: string) => text.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

/** Strings match ignoring case, so "Design" and "design" are one tag. Other values by identity. */
function sameTag<T>(a: T, b: T): boolean {
  return typeof a === 'string' && typeof b === 'string' ? sameText(a, b) : Object.is(a, b);
}

/**
 * A field that turns entries into removable chips, on ng-primitives combobox. The chips sit in the
 * field before the text, and the field grows a row at a time to fit them. Enter or a separator
 * (comma by default) adds what was typed, Backspace in an empty field removes the last chip, and a
 * pasted list splits on the separators. With `suggestions`, a list narrows as you type; Enter
 * takes the best match and a separator always takes the text as typed. Adding a tag that is
 * already there nudges the existing chip instead. Chips scale in, glide (rubyLayout) and play
 * out; the text entry moves with them at once.
 *
 *   <ruby-tag-input [(value)]="tags" [suggestions]="known" placeholder="Add tag" aria-label="Tags" />
 *   <ruby-tag-input formControlName="tags" aria-label="Tags" />
 */
@Component({
  selector: 'ruby-tag-input',
  imports: [RUBY_COMBO_IMPORTS, RubyChip, RubyLayout, RubySmoothCaret],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideValueAccessor(() => RubyTagInput)],
  host: { '[attr.id]': 'null', class: 'ruby-tag-input' },
  template: `
    <ruby-field
      #field
      ngpCombobox
      #cb="ngpCombobox"
      ngpComboboxMultiple
      [ngpComboboxValue]="primitiveValue()"
      [ngpComboboxCompareWith]="compareOptions"
      (ngpComboboxValueChange)="picked($event)"
      (ngpComboboxOpenChange)="$event && frozen() && cb.closeDropdown()"
      [ngpComboboxDisabled]="isDisabled()"
      [ngpComboboxDropdownPlacement]="placement()"
    >
      <div
        #track
        class="ruby-chip-track ruby-tag-track"
      >
        @for (tag of value(); track tag; let i = $index) {
          <ruby-chip
            rubyLayout
            variant="sunken"
            [removable]="!frozen()"
            [removeLabel]="labels.removeItem(chipLabels()[i])"
            (removed)="drop(tag)"
            animate.enter="ruby-chip-in"
            (animate.leave)="fold($event)"
            >{{ chipLabels()[i] }}</ruby-chip
          >
        }
        <!-- No rubyLayout: the caret must land with the new chip, and a folding chip already
             carries the entry along through layout. A glide hid the caret until it settled.
             The entry holds the drawn caret, so it moves with the text. -->
        <span class="ruby-tag-entry">
          <input
            #input
            rubySmoothCaret
            ngpComboboxInput
            [id]="id()"
            class="ruby-input"
            enterkeyhint="enter"
            [value]="query()"
            [readOnly]="readonly()"
            [placeholder]="value().length || readonly() ? '' : placeholder()"
            [attr.aria-label]="label()"
            [attr.aria-readonly]="readonly() || null"
            [attr.aria-required]="formRequired()"
            [attr.aria-invalid]="showInvalid() || null"
            (input)="typed($event)"
            (paste)="pasted($event)"
            (click)="offers() && !frozen() && cb.openDropdown()"
            (keydown.enter)="enter($event, cb)"
            (keydown.backspace)="back($event)"
          />
        </span>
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
            [row]="optionTemplate()"
            [groupTemplate]="groupTemplate()"
            [loading]="loading()"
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
export class RubyTagInput<T = string> extends RubyChipField<T> {
  protected readonly labels = injectRubyLabels();
  /** The text input's id, so a `<label for>` can name it. */
  public readonly id = input(uniqueId('ruby-tag-input'));
  public readonly value = model<T[]>([]);
  protected readonly primitiveValue = computed(() => this.value().map(comboValue));
  protected readonly control = this.value;
  /** The ARIA state sits on the text input, which carries the combobox role. */
  protected override readonly ariaOnHost = false;
  /** Disabled or read-only: chips and text stay as they are; read-only keeps focus and the form value. */
  protected readonly frozen = computed(() => this.isDisabled() || this.readonly());
  /** Known tags offered while typing: strings, or options for other value types. Tags already added are left out. */
  public readonly suggestions = input<ReadonlyArray<RubyTagSuggestion<T>>>([]);
  public readonly placeholderOverride = input<string>(undefined, { alias: 'placeholder' });
  public readonly placeholder = injectLabelOr(this.placeholderOverride, 'tagPlaceholder');
  /** Strings that end a tag when typed or pasted. Enter always ends one. */
  public readonly separators = input<readonly string[]>(DEFAULT_SEPARATORS);
  /** Turns typed text into a value, after trimming. Default: the text itself. */
  public readonly transform = input<((text: string) => T) | undefined>(undefined);
  /** Returns false for a value the field should not take; it is reported through `rejected`. */
  public readonly validate = input<((value: T) => boolean) | undefined>(undefined);
  /** The most tags the field takes. */
  public readonly max = input<number | undefined>(undefined);
  /** Off: only suggestions can be added, and typed text must match a suggestion's label. */
  public readonly allowCreate = input(true, { transform: booleanAttribute });
  /** Adds the typed text when focus leaves the field. */
  public readonly addOnBlur = input(false, { transform: booleanAttribute });
  /** Off: `suggestions` show as given, for a server search fed from `queryChange`. */
  public readonly filter = input(true, { transform: booleanAttribute });
  /** The suggestions are on their way: the open list shows skeleton rows. */
  public readonly loading = input(false, { transform: booleanAttribute });
  /** Tells two values apart. Default: strings ignoring case, other values by identity. */
  public readonly compareWith = input<(a: T, b: T) => boolean>(sameTag);
  /** The chip text for a value no suggestion names. Default: `String(value)`. */
  public readonly displayWith = input<(value: T) => string>(String);
  public readonly queryChange = output<string>();
  /** Entries from one add that the field did not take. */
  public readonly rejected = output<readonly RubyTagRejection[]>();

  protected readonly options = computed<Array<RubyPickOption<T>>>(() =>
    this.suggestions().map((s) => (typeof s === 'string' ? { value: s, label: s } : s)),
  );
  /** A dropdown exists: there are suggestions, or a server search provides them. */
  protected readonly offers = computed(() => this.suggestions().length > 0 || !this.filter());

  /** A server search keeps the chip labels while its results swap or load. */
  private readonly known = pickedOptions(
    this.options,
    this.value,
    this.compareWith,
    () => !this.filter(),
  );
  protected readonly chipLabels = computed(() => {
    const known = this.known();
    return this.value().map((v, i) => known[i]?.label ?? this.displayWith()(v));
  });

  /** The matching suggestions, best first, then the typed text as a new tag. */
  protected readonly shown = computed<ReadonlyArray<RubyPickOption<T>>>(() => {
    if (this.frozen()) {
      return [];
    }
    const has = (v: T) => this.value().some((t) => this.compareWith()(t, v));
    const q = this.query().trim();
    const rows = optionRows(
      this.options().filter((o) => !has(o.value)),
      this.filter() ? q : '',
      this.loading(),
    );
    if (this.loading() || !this.offers() || !this.allowCreate() || q === '') {
      return rows;
    }
    const known = this.options().some((o) => sameText(o.label, q));
    const created = known ? undefined : this.create(q);
    const isNew = created !== undefined && !has(created) && this.validate()?.(created) !== false;
    return isNew
      ? [
          ...rows,
          {
            value: created,
            label: q,
            icon: rubyPlus,
            hint: this.labels.tagNew,
          },
        ]
      : rows;
  });

  private readonly separatorPattern = computed(() => {
    const parts = this.separators().filter(Boolean).map(escapeRegExp);
    return parts.length > 0 ? new RegExp(`(?:${parts.join('|')})+`) : undefined;
  });

  private readonly inputEl = viewChild.required<unknown, ElementRef<HTMLInputElement>>('input', {
    read: ElementRef,
  });
  private readonly caret = viewChild.required(RubySmoothCaret);
  private readonly chipEls = viewChildren<unknown, ElementRef<HTMLElement>>(RubyChip, {
    read: ElementRef<HTMLElement>,
  });
  private readonly announcer = inject(RubyAnnouncer);

  public constructor() {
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

  protected readonly compareOptions = (a: T, b: T): boolean =>
    compareValues(this.compareWith(), optionValue(a), optionValue(b));

  /** Adds each tag, skipping blanks. A tag that is already there gets a nudge instead. */
  public add(...raw: string[]): void {
    this.addTexts(raw);
  }

  protected override drop(tag: T): void {
    if (this.frozen()) {
      return;
    }
    const label = this.chipLabels().at(this.value().findIndex((v) => this.compareWith()(v, tag)));
    super.drop(tag);
    this.announcer
      .polite(this.labels.tagRemoved(label ?? this.displayWith()(tag)))
      .catch((error: unknown) => reportError(error));
  }

  protected override back(event: Event): void {
    if (!this.readonly()) {
      super.back(event);
    }
  }

  /** A separator (typed, or from a phone keyboard that sends no key name) ends the tag before it. */
  protected typed(event: Event): void {
    const input = requireElement(event.target, HTMLInputElement);
    if (this.frozen()) {
      input.value = this.query();
      return;
    }
    const parts = this.split(input.value);
    const rest = parts.pop() ?? '';
    if (parts.length === 0) {
      this.setQuery(rest, this.queryChange);
      return;
    }
    const kept = this.addTexts(parts);
    this.setInput(rest === '' ? kept : rest);
  }

  protected pasted(event: ClipboardEvent): void {
    if (this.frozen()) {
      event.preventDefault();
      return;
    }
    const text = event.clipboardData?.getData('text') ?? '';
    if (this.split(text).length < 2) {
      return;
    }
    event.preventDefault();
    this.setInput(this.addTexts(this.split(this.query() + text)));
  }

  /**
   * A pick from the list (Enter on the active option, or a click). The bound
   * `ngpComboboxValue` keeps the primitive controlled, so a rejected pick stays unselected and
   * can be tried again.
   */
  protected picked(next: T[]): void {
    if (this.frozen()) {
      return;
    }
    const rows = this.shown();
    const entries = next
      .map(optionValue)
      .filter((v) => !this.value().some((t) => this.compareWith()(t, v)))
      .map((value) => ({
        text:
          rows.find((o) => this.compareWith()(o.value, value))?.label ?? this.displayWith()(value),
        found: { value },
      }));
    this.addEntries(entries, entries.length === 1);
    // The computation is lazy. Read it before queryChange, whose handler may clear the suggestions.
    this.known();
    this.setInput('');
  }

  /** Enter with no active option adds the text as typed; otherwise the combobox picks it. */
  protected enter(event: Event, cb: NgpCombobox): void {
    if (cb.open() && Boolean(cb.activeDescendantManager.id())) {
      return;
    }
    event.preventDefault();
    if (this.frozen()) {
      return;
    }
    this.setInput(this.addTexts(this.split(this.query())));
  }

  protected override focusLeft(event: FocusEvent): void {
    if (this.addOnBlur() && !this.frozen() && this.query().trim() !== '' && this.hasLeft(event)) {
      this.setInput(this.addTexts(this.split(this.query())));
    }
    super.focusLeft(event);
  }

  private split(text: string): string[] {
    const pattern = this.separatorPattern();
    return pattern ? text.split(pattern) : [text];
  }

  private create(text: string): T {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Without transform the value type is string, the documented default.
    return this.transform()?.(text) ?? (text as T);
  }

  /**
   * The value typed text stands for: a suggestion with exactly this label, or with allowCreate
   * off one whose label matches ignoring case; otherwise the transformed text. Null when it
   * names no suggestion and new tags are off.
   */
  private resolve(text: string): { value: T } | null {
    const options = this.options();
    const known =
      options.find((o) => o.label === text) ??
      (this.allowCreate() ? undefined : options.find((o) => sameText(o.label, text)));
    if (known) {
      return { value: known.value };
    }
    return this.allowCreate() ? { value: this.create(text) } : null;
  }

  /** Returns the text to leave in the input: the one entry that could not be added, if any. */
  private addTexts(raw: readonly string[]): string {
    const entries = raw
      .map((t) => t.trim())
      .filter(Boolean)
      .map((text) => ({ text, found: this.resolve(text) }));
    return this.addEntries(entries, raw.length === 1);
  }

  private addEntries(
    entries: ReadonlyArray<{
      readonly text: string;
      readonly found: { value: T } | null;
    }>,
    single: boolean,
  ): string {
    if (this.frozen() || entries.length === 0) {
      return '';
    }
    const next = [...this.value()];
    const added: string[] = [];
    const rejected: RubyTagRejection[] = [];
    // A loop: each accepted entry changes what the next one is checked against.
    for (const { text, found } of entries) {
      const reason = found ? this.rejectReason(found.value, next, single) : 'unknown';
      if (reason !== null) {
        rejected.push({ text, reason });
      } else if (found) {
        next.push(found.value);
        added.push(
          this.options().find((o) => this.compareWith()(o.value, found.value))?.label ?? text,
        );
      }
    }
    this.report(next, added, rejected);
    const kept = rejected.filter((r) => r.reason !== 'duplicate');
    return kept.length === 1 ? kept[0].text : '';
  }

  /** Why `value` cannot join `tags`, or null when it can. A lone duplicate nudges its chip. */
  private rejectReason(value: T, tags: readonly T[], single: boolean): RubyTagRejectReason | null {
    const at = tags.findIndex((v) => this.compareWith()(v, value));
    if (at !== -1) {
      if (single) {
        this.nudge(at);
      }
      return 'duplicate';
    }
    if (this.validate()?.(value) === false) {
      return 'invalid';
    }
    return tags.length >= (this.max() ?? Infinity) ? 'max' : null;
  }

  private report(next: T[], added: readonly string[], rejected: readonly RubyTagRejection[]): void {
    if (added.length > 0) {
      this.commit(next);
      this.announcer
        .polite(
          added.length === 1 ? this.labels.tagAdded(added[0]) : this.labels.tagsAdded(added.length),
        )
        .catch((error: unknown) => reportError(error));
    }
    if (rejected.length > 0) {
      this.rejected.emit(rejected);
    }
  }

  private setInput(text: string): void {
    const input = this.inputEl().nativeElement;
    this.setQuery(text, this.queryChange);
    if (input.value !== text) {
      input.value = text;
      this.caret().land();
    }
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
