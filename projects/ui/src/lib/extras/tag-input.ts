import {
  ChangeDetectionStrategy,
  DestroyRef,
  afterNextRender,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { NgpCombobox } from 'ng-primitives/combobox';
import { RuChip } from '../display/chip';
import { RuLayout } from '../effects/layout';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { ruPlus, ruTag } from '../icons/icons';
import { RU_COMBO_IMPORTS } from '../pickers/combo-parts';
import { RuPickOption, rankOptions } from '../pickers/option';
import { RuAnnouncer } from '../services/announcer';

/**
 * - `inside`: chips sit in the field before the text, and the field grows to fit them.
 * - `tray`: the field stays a pill; chips with a colour dot gather in a well under it.
 * - `line`: one line that never grows; chips scroll sideways and the newest stays in view.
 */
export type RuTagInputLook = 'inside' | 'tray' | 'line';

/** Characters that end a tag when typed or pasted. */
const SEPARATORS = /[,;\n\t]+/;
const DOT_HUES = ['blue', 'green', 'amber', 'violet', 'pink', 'teal', 'orange', 'cyan', 'indigo', 'lime'] as const;

const same = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: 'accent' }) === 0;

/**
 * A field that turns entries into removable chips, on ng-primitives combobox. Enter or a comma
 * adds what was typed, Backspace in an empty field removes the last chip, and a pasted list splits
 * on commas, semicolons, tabs and new lines. With `suggestions`, a list narrows as you type; Enter
 * takes the best match and a comma always takes the text as typed. Adding a tag that is already
 * there nudges the existing chip instead. Chips scale in, glide (ruLayout) and play out.
 *
 *   <ru-tag-input [(value)]="tags" [suggestions]="known" placeholder="Add tag" aria-label="Tags" />
 */
@Component({
  selector: 'ru-tag-input',
  imports: [RU_COMBO_IMPORTS, RuChip, RuLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-tag-input', '[attr.data-look]': 'look()' },
  template: `
    <ru-field
      #field
      ngpCombobox
      #cb="ngpCombobox"
      ngpComboboxMultiple
      [ngpComboboxValue]="value()"
      (ngpComboboxValueChange)="picked($event)"
      [ngpComboboxDisabled]="disabled()"
      ngpComboboxDropdownPlacement="bottom-start"
      [ngpComboboxDropdownOffset]="6"
    >
      @if (look() === 'tray') {
        <ru-icon [icon]="tagIcon" />
      }
      <div #track class="ru-tag-track" [attr.data-fade]="fade()" (scroll)="onScroll()">
        @if (look() !== 'tray') {
          @for (tag of value(); track tag) {
            <ru-chip ruLayout variant="sunken" removable [removeLabel]="'Remove ' + tag" (removed)="drop(tag)" animate.enter="ru-chip-in" animate.leave="ru-chip-out">{{ tag }}</ru-chip>
          }
        }
        <input
          #input
          ruLayout
          ngpComboboxInput
          class="ru-input"
          enterkeyhint="enter"
          [value]="query()"
          [placeholder]="value().length && look() !== 'tray' ? '' : placeholder()"
          [attr.aria-label]="label()"
          (input)="typed($event)"
          (paste)="pasted($event)"
          (click)="suggestions().length && cb.openDropdown()"
          (keydown.enter)="enter($event, cb)"
          (keydown.backspace)="back()"
        />
      </div>

      <div *ngpComboboxPortal ngpComboboxDropdown [ruPickFloat]="fieldEl().nativeElement">
        @if (shown().length) {
          <div class="ru-float-surface ru-pick-surface" ruShape ruLayer="2">
            <ru-option-list
              [active]="cb.activeDescendantManager.id()"
              (activate)="cb.activeDescendantManager.activateById($event, { origin: 'pointer', scroll: false })"
            >
              @for (o of shown(); track o.value) {
                <div class="ru-option" ngpComboboxOption [ngpComboboxOptionValue]="o.value">
                  <ru-option-content [option]="o" [query]="query()" />
                </div>
              }
            </ru-option-list>
          </div>
        }
      </div>
    </ru-field>
    @if (look() === 'tray' && value().length) {
      <div class="ru-tag-tray" ruShape ruLayer="-2" animate.enter="ru-tag-tray-in">
        @for (tag of value(); track tag) {
          <ru-chip ruLayout removable [removeLabel]="'Remove ' + tag" (removed)="drop(tag)" animate.enter="ru-chip-in" animate.leave="ru-chip-out">
            <span ruLead class="ru-tag-dot" [style.--tag-dot]="dot(tag)"></span>{{ tag }}
          </ru-chip>
        }
      </div>
    }
  `,
  styleUrls: ['./tag-input.scss', '../pickers/combobox.scss', '../pickers/pick-panel.scss', '../pickers/multi-select.scss'],
})
export class RuTagInput {
  readonly value = model<string[]>([]);
  /** Known tags offered while typing. Tags already added are left out. */
  readonly suggestions = input<readonly string[]>([]);
  readonly look = input<RuTagInputLook>('inside');
  readonly placeholder = input('Add tag');
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly tagIcon = ruTag;
  protected readonly fieldEl = viewChild.required('field', { read: ElementRef<HTMLElement> });
  protected readonly query = signal('');
  /** Which edges of the `line` track hide chips and fade: `start`, `end`, `both` or none. */
  protected readonly fade = signal<'start' | 'end' | 'both' | null>(null);

  /** The matching suggestions, best first, then the typed text as a new tag. */
  protected readonly shown = computed<RuPickOption<string>[]>(() => {
    const tags = this.value();
    const q = this.query().trim();
    const known = rankOptions(
      this.suggestions()
        .filter((s) => !tags.some((t) => same(t, s)))
        .map((s) => ({ value: s, label: s })),
      q,
    );
    const isNew = q && !tags.some((t) => same(t, q)) && !known.some((o) => same(o.value, q));
    return isNew && this.suggestions().length ? [...known, { value: q, label: q, icon: ruPlus, hint: 'New' }] : known;
  });

  private readonly combobox = viewChild.required(NgpCombobox);
  private readonly track = viewChild.required('track', { read: ElementRef<HTMLElement> });
  private readonly inputEl = viewChild.required('input', { read: ElementRef<HTMLInputElement> });
  private readonly chips = viewChildren(RuChip);
  private readonly chipEls = viewChildren(RuChip, { read: ElementRef<HTMLElement> });
  private readonly motion = inject(RuMotion);
  private readonly announcer = inject(RuAnnouncer);

  constructor() {
    // The fades also change when the field is resized.
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(() => this.onScroll());
      observer.observe(this.track().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
    // While typing, the best match is active so Enter takes it; with nothing to offer, the list closes.
    afterRenderEffect(() => {
      const shown = this.shown();
      const q = this.query();
      untracked(() => {
        const cb = this.combobox();
        if (!cb.open()) return;
        if (!shown.length) cb.closeDropdown();
        else if (q) cb.activeDescendantManager.first({ origin: 'keyboard' });
      });
    });
    // On one line, keep the newest chip and the caret in view once tags change.
    let first = true;
    afterRenderEffect(() => {
      this.value();
      if (this.look() !== 'line') return;
      const skip = first;
      first = false;
      this.onScroll();
      if (skip) return;
      const track = this.track().nativeElement;
      track.scrollTo({ left: track.scrollWidth, behavior: this.motion.instant() ? 'instant' : 'smooth' });
    });
  }

  /** Adds each tag, skipping blanks. A tag that is already there gets a nudge instead. */
  add(...raw: string[]): void {
    for (const tag of raw.map((t) => t.trim()).filter(Boolean)) {
      const at = this.value().findIndex((t) => same(t, tag));
      if (at >= 0) {
        this.nudge(at);
        continue;
      }
      this.value.update((list) => [...list, tag]);
      this.announcer.polite(`Added ${tag}`);
    }
  }

  protected drop(tag: string): void {
    this.value.update((list) => list.filter((t) => t !== tag));
    this.announcer.polite(`Removed ${tag}`);
  }

  /** A comma (typed, or from a phone keyboard that sends no key name) ends the tag before it. */
  protected typed(event: Event): void {
    const input = event.target as HTMLInputElement;
    const parts = input.value.split(SEPARATORS);
    const rest = parts.pop() ?? '';
    if (parts.length) {
      this.add(...parts);
      input.value = rest;
    }
    this.query.set(rest);
  }

  protected pasted(event: ClipboardEvent): void {
    const text = event.clipboardData?.getData('text') ?? '';
    if (!SEPARATORS.test(text)) return;
    event.preventDefault();
    this.add(...(this.query() + text).split(SEPARATORS));
    this.clearQuery();
  }

  /** A pick from the list (Enter on the active option, or a click). */
  protected picked(next: string[]): void {
    this.add(...next.filter((t) => !this.value().includes(t)));
    this.clearQuery();
  }

  /** Enter with no active option adds the text as typed; otherwise the combobox picks it. */
  protected enter(event: Event, cb: NgpCombobox): void {
    if (cb.open() && cb.activeDescendantManager.id()) return;
    event.preventDefault();
    this.add(this.query());
    this.clearQuery();
  }

  protected back(): void {
    if (this.query()) return;
    const chips = this.chips();
    // Chips render a frame after the value changes; until then drop the value without the exit.
    if (chips.length === this.value().length && chips.length) chips[chips.length - 1].remove();
    else this.value.update((list) => list.slice(0, -1));
  }

  protected onScroll(): void {
    const { scrollLeft, scrollWidth, clientWidth } = this.track().nativeElement;
    const start = scrollLeft > 1;
    const end = scrollLeft + clientWidth < scrollWidth - 1;
    this.fade.set(start && end ? 'both' : start ? 'start' : end ? 'end' : null);
  }

  protected dot(tag: string): string {
    const hash = [...tag.toLowerCase()].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
    return `var(--${DOT_HUES[Math.abs(hash) % DOT_HUES.length]}-700)`;
  }

  private clearQuery(): void {
    this.query.set('');
    this.inputEl().nativeElement.value = '';
  }

  /** A short sideways shake on the chip that already holds this tag. */
  private nudge(index: number): void {
    const el = this.chipEls()[index]?.nativeElement;
    if (!el || this.motion.instant()) return;
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    el.animate(
      [{ transform: 'none' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(-2px)' }, { transform: 'none' }],
      { duration: this.motion.ms(RU_DURATION.morph), easing: RU_EASE.io },
    );
  }
}
