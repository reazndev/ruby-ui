import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input, model, viewChild } from '@angular/core';
import { NgpPopoverTrigger } from 'ng-primitives/popover';
import { RuButton } from '../actions/button';
import { RuSegmented } from '../choice/segmented';
import { RuToggle } from '../choice/toggle';
import { RuContentSwap } from '../effects/content-swap';
import { ruChevronDown } from '../icons';
import { RuPopover, RuPopoverTrigger } from '../overlays/popover';
import { RuListbox } from '../pickers/listbox';
import { RuPickOption } from '../pickers/option';

/**
 * Picks the model of a chat, and how hard it thinks (effort), from one quiet trigger in the
 * composer's tools: "Opus 5.5" plus a small gauge whose filled bars show the effort. It opens a
 * popover with the models (hint = a short tag such as "Fast") and, when `efforts` are given, an
 * effort row. A new pick cross-fades into the trigger, whose width follows. Without efforts, picking a model closes the panel; with them it stays open so both
 * can be set in one go.
 *
 *   <ru-model-picker [models]="models" [(model)]="model" [efforts]="efforts" [(effort)]="effort" />
 */
@Component({
  selector: 'ru-model-picker',
  imports: [RuButton, RuPopover, RuPopoverTrigger, RuListbox, RuSegmented, RuToggle, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-model-picker' },
  template: `
    <button
      ruButton
      variant="ghost"
      size="sm"
      class="ru-model-trigger"
      [iconEnd]="chevron"
      [ruPopoverTrigger]="panel"
      ruPopoverTriggerPlacement="top-start"
      [attr.aria-label]="label() + ': ' + summary()"
    >
      <ru-content-swap [key]="current()?.label" [direction]="0">{{ current()?.label ?? placeholder() }}</ru-content-swap>
      @if (efforts().length) {
        <span class="ru-effort-gauge" aria-hidden="true">
          @for (e of efforts(); track e.value; let i = $index) {
            <span [attr.data-on]="i <= effortIndex() ? '' : null" [style.height.%]="35 + (65 * (i + 1)) / efforts().length"></span>
          }
        </span>
      }
    </button>
    <ng-template #panel>
      <ru-popover class="ru-model-panel">
        <ru-listbox autofocus bare look="pill" [options]="models()" [value]="[model()]" (valueChange)="pick($event)" [attr.aria-label]="label()" />
        @if (efforts().length) {
          <div class="ru-model-effort">
            <span class="ru-model-effort-label" [id]="effortId">Effort</span>
            <ru-segmented [value]="effort()" (valueChange)="effort.set($event)" [attr.aria-labelledby]="effortId">
              @for (e of efforts(); track e.value) {
                <button [ruToggle]="e.value">{{ e.label }}</button>
              }
            </ru-segmented>
          </div>
        }
      </ru-popover>
    </ng-template>
  `,
  styleUrl: './model-picker.scss',
})
export class RuModelPicker<M = string, E = string> {
  readonly models = input.required<readonly RuPickOption<M>[]>();
  readonly model = model<M | null>(null);
  /** Effort levels, lowest first. Leave empty for models without an effort setting. */
  readonly efforts = input<readonly RuPickOption<E>[]>([]);
  readonly effort = model<E | null>(null);
  /** Accessible name of the trigger and the model list. */
  readonly label = input('Model');
  readonly placeholder = input('Model');

  protected readonly chevron = ruChevronDown;
  protected readonly effortId = `ru-model-effort-${nextId++}`;
  protected readonly current = computed(() => this.models().find((m) => m.value === this.model()));
  protected readonly effortIndex = computed(() => this.efforts().findIndex((e) => e.value === this.effort()));
  /** What the trigger reads out: the model, and the effort when there is one. */
  protected readonly summary = computed(() => {
    const effort = this.efforts()[this.effortIndex()];
    const name = this.current()?.label ?? this.placeholder();
    return effort ? `${name}, ${effort.label} effort` : name;
  });
  private readonly trigger = viewChild.required(NgpPopoverTrigger);

  protected pick(values: readonly (M | null)[]): void {
    const [value] = values;
    if (value === undefined || value === null) return;
    this.model.set(value);
    if (!this.efforts().length) void this.trigger().hide();
  }
}

let nextId = 0;
