import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  input,
  model,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { NgpPopoverTrigger, NgpPopoverTriggerStateToken } from 'ng-primitives/popover';
import type { NgpPlacement } from 'ng-primitives/portal';

import { RubyButton } from '../actions/button';
import { RubySegmented } from '../choice/segmented';
import { RubyToggle } from '../choice/toggle';
import { RubyContentSwap } from '../effects/content-swap';
import { RubyAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { rubyChevronDown } from '../icons';
import { RubyPopover, RubyPopoverTrigger } from '../overlays/popover';
import { RubyListbox, RubyOption } from '../pickers/listbox';
import { compareValues, optionName, optionRows, type RubyPickOption } from '../pickers/option';
import { RubyOptionTemplate } from '../pickers/option-list';
import { injectLabelOr, injectRubyLabels } from '../services/labels';

/**
 * Hides the popover from the listbox inside it, which would close it on every pick. The picker
 * decides that itself: the panel stays open while there is an effort to set.
 */
@Directive({
  selector: 'ruby-listbox[rubyKeepOpen]',
  providers: [{ provide: NgpPopoverTriggerStateToken, useValue: null }],
})
class RubyKeepOpen {}

/**
 * Picks the model of a chat, and how hard it thinks (effort), from one quiet trigger in the
 * composer's tools: "Opus 5.5" plus a small gauge whose filled bars show the effort. It opens a
 * popover with the models (hint = a short tag such as "Fast") and, when `efforts` are given, an
 * effort row. A new pick cross-fades into the trigger, whose width follows. Without efforts, picking a model closes the panel; with them it stays open so both
 * can be set in one go.
 *
 * An `ng-template rubyOption` child draws each model row (a logo, a context size); its context is
 * the option and `selected`. Object values match by `compareWith`. While `loading`, the open list
 * shows skeleton rows.
 *
 *   <ruby-model-picker [models]="models" [(model)]="model" [efforts]="efforts" [(effort)]="effort" />
 */
@Component({
  selector: 'ruby-model-picker',
  imports: [
    RubyButton,
    RubyPopover,
    RubyPopoverTrigger,
    RubyListbox,
    RubyKeepOpen,
    RubySegmented,
    RubyToggle,
    RubyContentSwap,
    RubyOption,
    RubyAutoSkeleton,
    NgTemplateOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-model-picker' },
  template: `
    <button
      rubyButton
      variant="ghost"
      size="sm"
      class="ruby-model-trigger"
      [iconEnd]="chevron"
      [rubyPopoverTrigger]="panel"
      [rubyPopoverTriggerPlacement]="placement()"
      [attr.aria-label]="label() + ': ' + summary()"
    >
      <ruby-content-swap
        [key]="current()?.label"
        [direction]="0"
        >{{ current()?.label ?? placeholder() }}</ruby-content-swap
      >
      @if (efforts().length) {
        <span
          class="ruby-effort-gauge"
          aria-hidden="true"
        >
          @for (e of efforts(); track e.value; let i = $index) {
            <span
              [attr.data-on]="i <= effortIndex() ? '' : null"
              [style.height.%]="35 + (65 * (i + 1)) / efforts().length"
            ></span>
          }
        </span>
      }
    </button>
    <ng-template #panel>
      <ruby-popover class="ruby-model-panel">
        <ruby-listbox
          autofocus
          rubyKeepOpen
          bare
          look="pill"
          [rubySkeleton]="loading()"
          [options]="row() ? [] : rows()"
          [compareWith]="same()"
          [value]="[model()]"
          (valueChange)="pick($event)"
          [attr.aria-label]="label()"
        >
          @if (row(); as custom) {
            @for (m of rows(); track m.value) {
              <div
                rubyOption
                [value]="m.value"
                [disabled]="!!m.disabled"
                [attr.aria-label]="optionName(m, true)"
              >
                <ng-container
                  [ngTemplateOutlet]="custom.template"
                  [ngTemplateOutletContext]="{ $implicit: m, selected: same()(m.value, model()) }"
                />
              </div>
            }
          }
        </ruby-listbox>
        @if (efforts().length) {
          <div class="ruby-model-effort">
            <span
              class="ruby-model-effort-label"
              [id]="effortId"
              >{{ labels.effort }}</span
            >
            <ruby-segmented
              [value]="effort()"
              (valueChange)="effort.set($event)"
              [attr.aria-labelledby]="effortId"
            >
              @for (e of efforts(); track e.value) {
                <button [rubyToggle]="e.value">{{ e.label }}</button>
              }
            </ruby-segmented>
          </div>
        }
      </ruby-popover>
    </ng-template>
  `,
  styleUrl: './model-picker.scss',
})
export class RubyModelPicker<M = string, E = string> {
  protected readonly labels = injectRubyLabels();
  readonly models = input.required<ReadonlyArray<RubyPickOption<M>>>();
  readonly model = model<M | null>(null);
  /** Effort levels, lowest first. Leave empty for models without an effort setting. */
  readonly efforts = input<ReadonlyArray<RubyPickOption<E>>>([]);
  readonly effort = model<E | null>(null);
  /** Accessible name of the trigger and the model list. */
  readonly labelOverride = input<string>(undefined, { alias: 'label' });
  readonly label = injectLabelOr(this.labelOverride, 'model');
  readonly placeholderOverride = input<string>(undefined, { alias: 'placeholder' });
  readonly placeholder = injectLabelOr(this.placeholderOverride, 'model');
  /** Where the list opens: a side, plus `-start` or `-end` to align it there (centred without). */
  readonly placement = input<NgpPlacement>('top-start');
  /** How two model values are matched, for object values that are not the same instance. */
  readonly compareWith = input<(a: M, b: M) => boolean>(Object.is);
  /** The models are on their way: the open list shows skeleton rows. */
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly optionName = optionName;
  private readonly optionTemplate = contentChild<RubyOptionTemplate<M>>(RubyOptionTemplate);
  /** Skeleton rows keep the default look: their sample values mean nothing to a custom row. */
  protected readonly row = computed(() => (this.loading() ? undefined : this.optionTemplate()));
  protected readonly rows = computed(() => optionRows(this.models(), '', this.loading()));
  /** `compareWith`, with no model picked (null) matching only itself. */
  protected readonly same = computed(() => {
    const compare = this.compareWith();
    return (a: M | null, b: M | null) =>
      a === null || b === null ? a === b : compareValues(compare, a, b);
  });

  protected readonly chevron = rubyChevronDown;
  protected readonly effortId = `ruby-model-effort-${nextId++}`;
  protected readonly current = computed(() => {
    const same = this.same();
    return this.models().find((m) => same(m.value, this.model()));
  });
  protected readonly effortIndex = computed(() =>
    this.efforts().findIndex((e) => e.value === this.effort()),
  );
  /** What the trigger reads out: the model, and the effort when there is one. */
  protected readonly summary = computed(() => {
    const index = this.effortIndex();
    const effort = index < 0 ? undefined : this.efforts()[index];
    const name = this.current()?.label ?? this.placeholder();
    return effort ? this.labels.modelWithEffort(name, effort.label) : name;
  });
  private readonly trigger = viewChild.required(NgpPopoverTrigger);

  protected pick(values: ReadonlyArray<M | null>): void {
    const [value] = values;
    if (value === undefined || value === null) {
      return;
    }
    this.model.set(value);
    if (this.efforts().length === 0) {
      this.trigger()
        .hide()
        .catch((error: unknown) => reportError(error));
    }
  }
}

let nextId = 0;
