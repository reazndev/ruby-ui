import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import { NgpRovingFocusItem, ngpRovingFocusGroup, provideRovingFocusGroupState } from 'ng-primitives/roving-focus';
import { RuLayout } from '../effects/layout';
import { RuFuse } from '../foundations/fuse';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { RuShape } from '../foundations/shape/shape';
import { RuIcon } from '../icons/icon';
import { RuIconData } from '../icons/format';
import { ruCheck, ruX } from '../icons/icons';
import { RuAnnouncer } from '../services/announcer';
import { RU_TONE_STYLES, RuTone } from './badge';
import { foldChip } from './chip';

/** One tag: a plain string, or a value with its own label, icon, tone or disabled state. */
export interface RuTag<T = string> {
  readonly value: T;
  readonly label: string;
  readonly icon?: RuIconData;
  /** A coloured dot before the label. */
  readonly tone?: RuTone;
  readonly disabled?: boolean;
}

/** `none`: tags only show (and maybe remove). `single`: one may be picked. `multiple`: any number. */
export type RuTagSelection = 'none' | 'single' | 'multiple';

const asTag = <T>(t: T | RuTag<T>): RuTag<T> =>
  typeof t === 'object' && t !== null && 'label' in t ? (t as RuTag<T>) : { value: t as T, label: String(t) };

/**
 * A wrapping set of tags with one tab stop: arrow keys move between them (ng-primitives roving
 * focus), Space or Enter picks, Delete or Backspace removes. Tags are sunken −1 pills; picked
 * tags rise to +1 and neighbours that are both picked fuse into one pill with concave joins
 * (`ru-fuse`), across the gap between them. Tags scale in, play out and the rest glide over.
 *
 *   <ru-tag-group [(tags)]="labels" removable aria-label="Labels" />
 *   <ru-tag-group [tags]="filters" selection="multiple" [(selected)]="active" aria-label="Filter" />
 *
 * With `removable` the group drops a removed tag from `tags` itself and emits `removed`.
 */
@Component({
  selector: 'ru-tag-group',
  imports: [RuFuse, RuShape, RuIcon, RuLayout, NgpRovingFocusItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideRovingFocusGroupState({ inherit: false })],
  host: {
    class: 'ru-tag-group',
    '[attr.role]': 'selection() === "none" ? "list" : "listbox"',
    '[attr.aria-multiselectable]': 'selection() === "multiple" ? "true" : null',
    '[attr.aria-orientation]': '"horizontal"',
    '[attr.data-selection]': 'selection()',
    '[attr.data-disabled]': 'disabled() ? "" : null',
  },
  template: `
    @if (selection() !== 'none') {
      <ru-fuse [items]="tagEls()" [on]="on()" [maxGap]="12" />
    }
    @for (tag of list(); track tag.value) {
      <div
        #tag
        class="ru-tag"
        ruShape
        ruLayout
        ngpRovingFocusItem
        [ngpRovingFocusItemDisabled]="!!tag.disabled || disabled()"
        [attr.role]="selection() === 'none' ? 'listitem' : 'option'"
        [attr.aria-selected]="selection() === 'none' ? null : isSelected(tag.value)"
        [attr.aria-disabled]="tag.disabled || disabled() ? 'true' : null"
        [attr.aria-keyshortcuts]="removable() && !tag.disabled ? 'Delete' : null"
        [attr.data-layer]="isSelected(tag.value) ? 1 : -1"
        [attr.data-paint]="isSelected(tag.value) ? 'control' : null"
        [attr.data-selected]="isSelected(tag.value) ? '' : null"
        [attr.data-disabled]="tag.disabled || disabled() ? '' : null"
        [attr.data-tone]="tag.tone ?? null"
        [animate.enter]="settled() ? 'ru-tag-in' : ''"
        (click)="toggle(tag)"
        (keydown)="key($event, tag)"
      >
        @if (selection() === 'multiple') {
          <span class="ru-tag-check" aria-hidden="true"><ru-icon [icon]="check" /></span>
        }
        @if (tag.tone) {
          <span class="ru-tag-dot" aria-hidden="true"></span>
        }
        @if (tag.icon) {
          <ru-icon class="ru-tag-icon" [icon]="tag.icon" />
        }
        <span class="ru-tag-label">{{ tag.label }}</span>
        @if (removable() && !tag.disabled && !disabled()) {
          <button type="button" class="ru-tag-x" tabindex="-1" [attr.aria-label]="removeLabel() + ' ' + tag.label" (click)="remove(tag, $event)">
            <ru-icon [icon]="x" />
          </button>
        }
      </div>
    }
    <ng-content />
  `,
  styles: [RU_TONE_STYLES],
  styleUrl: './tag-group.scss',
})
export class RuTagGroup<T = string> {
  /** The tags, in order. With `removable`, a removed tag is dropped from it. */
  readonly tags = model<readonly (T | RuTag<T>)[]>([]);
  readonly selection = input<RuTagSelection>('none');
  /** The picked values. */
  readonly selected = model<readonly T[]>([]);
  /** Each tag gets a remove button, and Delete or Backspace removes the focused one. */
  readonly removable = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Start of the remove button's label: "Remove Design". */
  readonly removeLabel = input('Remove');

  /** A tag was removed (after it played out). */
  readonly removed = output<T>();

  protected readonly check = ruCheck;
  protected readonly x = ruX;
  protected readonly list = computed(() => this.tags().map(asTag));
  private readonly tagRefs = viewChildren<ElementRef<HTMLElement>>('tag');
  protected readonly tagEls = computed(() => this.tagRefs().map((r) => r.nativeElement));
  protected readonly on = computed(() => {
    const picked = this.selected();
    return this.list().map((t) => picked.includes(t.value));
  });

  private readonly motion = inject(RuMotion);
  private readonly announcer = inject(RuAnnouncer);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly leaving = new Set<T>();

  /** After the first render: only tags added later scale in, so the fused pills measure full-size tags. */
  protected readonly settled = signal(false);

  constructor() {
    afterNextRender(() => this.settled.set(true));
    ngpRovingFocusGroup({ orientation: signal('horizontal'), wrap: signal(true), disabled: this.disabled });
  }

  protected isSelected(value: T): boolean {
    return this.selected().includes(value);
  }

  protected toggle(tag: RuTag<T>): void {
    const mode = this.selection();
    if (mode === 'none' || tag.disabled || this.disabled()) return;
    const on = this.isSelected(tag.value);
    if (mode === 'single') this.selected.set(on ? [] : [tag.value]);
    else this.selected.update((list) => (on ? list.filter((v) => v !== tag.value) : [...list, tag.value]));
  }

  protected key(event: KeyboardEvent, tag: RuTag<T>): void {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this.toggle(tag);
    } else if ((event.key === 'Delete' || event.key === 'Backspace') && this.removable() && !tag.disabled && !this.disabled()) {
      event.preventDefault();
      this.remove(tag);
    }
  }

  /** Plays the tag out, then drops it, keeping keyboard focus on a neighbour. */
  remove(tag: RuTag<T>, event?: Event): void {
    event?.stopPropagation();
    if (this.leaving.has(tag.value)) return;
    const index = this.list().findIndex((t) => t.value === tag.value);
    const el = this.tagEls()[index];
    if (!el) return;
    this.leaving.add(tag.value);
    const hadFocus = this.host.contains(document.activeElement);
    const done = () => {
      this.leaving.delete(tag.value);
      const els = this.tagEls();
      const next = els[index + 1] ?? els[index - 1];
      this.tags.update((list) => list.filter((t) => asTag(t).value !== tag.value));
      this.selected.update((list) => list.filter((v) => v !== tag.value));
      this.announcer.polite(`Removed ${tag.label}`);
      this.removed.emit(tag.value);
      if (hadFocus && next) next.focus();
    };
    if (this.motion.instant()) return done();
    foldChip(el, this.motion.ms(RU_DURATION.enter)).finished.then(done, done);
  }
}
