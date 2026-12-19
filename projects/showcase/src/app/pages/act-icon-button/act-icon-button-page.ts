import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  type RubyButtonSize,
  type RubyButtonVariant,
  RubyIconButton,
} from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  rubyBell,
  rubyCopy,
  rubyHeart,
  rubyMoreHorizontal,
  rubyPlus,
  rubySettings,
  rubyTrash2,
} from '@reazndev/ruby-ui/icons';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-act-icon-button-page',
  imports: [SC_KIT, RubyIconButton, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Icon button"
      lede="A ghost square by default; add round for a circle. Always with an accessible name."
    >
      <sc-versions>
        <sc-version
          name="Default"
          label="Ghost square"
        >
          @for (i of icons; track i.label) {
            <button
              rubyIconButton
              [icon]="i.icon"
              [aria-label]="i.label"
            ></button>
          }
        </sc-version>
        <sc-version
          name="Option"
          label="Secondary round"
        >
          @for (i of icons; track i.label) {
            <button
              rubyIconButton
              variant="secondary"
              round
              [icon]="i.icon"
              [aria-label]="i.label"
            ></button>
          }
          <button
            rubyIconButton
            variant="primary"
            round
            [icon]="plus"
            aria-label="New"
          ></button>
        </sc-version>
      </sc-versions>

      <sc-section title="Variants">
        <ng-container *rubyLazy>
          <button
            rubyIconButton
            variant="ghost"
            [icon]="settings"
            aria-label="Ghost"
          ></button>
          <button
            rubyIconButton
            variant="secondary"
            [icon]="settings"
            aria-label="Secondary"
          ></button>
          <button
            rubyIconButton
            variant="primary"
            round
            [icon]="plus"
            aria-label="Primary"
          ></button>
          <button
            rubyIconButton
            variant="danger"
            round
            [icon]="trash"
            aria-label="Danger"
          ></button>
        </ng-container>
      </sc-section>

      <sc-section title="Sizes">
        <ng-container *rubyLazy>
          <button
            rubyIconButton
            size="sm"
            variant="secondary"
            [icon]="settings"
            aria-label="Small settings"
          ></button>
          <button
            rubyIconButton
            variant="secondary"
            [icon]="settings"
            aria-label="Medium settings"
          ></button>
          <button
            rubyIconButton
            size="lg"
            variant="secondary"
            [icon]="settings"
            aria-label="Large settings"
          ></button>
          <button
            rubyIconButton
            size="sm"
            variant="primary"
            round
            [icon]="plus"
            aria-label="Small new"
          ></button>
          <button
            rubyIconButton
            variant="primary"
            round
            [icon]="plus"
            aria-label="Medium new"
          ></button>
          <button
            rubyIconButton
            size="lg"
            variant="primary"
            round
            [icon]="plus"
            aria-label="Large new"
          ></button>
        </ng-container>
      </sc-section>

      <sc-section title="Loading and disabled">
        <ng-container *rubyLazy>
          <button
            rubyIconButton
            variant="secondary"
            [icon]="copy"
            aria-label="Copy"
            [loading]="busy()"
            (click)="run()"
          ></button>
          <button
            rubyIconButton
            variant="danger"
            round
            [icon]="trash"
            aria-label="Delete"
            [loading]="busy()"
            (click)="run()"
          ></button>
          <button
            rubyIconButton
            [icon]="bell"
            aria-label="Notifications"
            disabled
          ></button>
          <button
            rubyIconButton
            variant="secondary"
            [icon]="bell"
            aria-label="Notifications"
            disabled
          ></button>
        </ng-container>
      </sc-section>

      <sc-section title="Round">
        <ng-container *rubyLazy>
          <button
            rubyIconButton
            round
            variant="secondary"
            [icon]="settings"
            aria-label="Settings"
          ></button>
          <button
            rubyIconButton
            round
            variant="primary"
            [icon]="plus"
            aria-label="New"
          ></button>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          variant: variant(),
          size: size(),
          round: round(),
          tweakLoading: tweakLoading(),
          tweakDisabled: tweakDisabled(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Variant
            <ruby-select
              [options]="variantOptions"
              [value]="variant()"
              (valueChange)="variant.set($event ?? 'ghost')"
              aria-label="Variant"
          /></label>
          <label class="ctrl"
            >Size
            <ruby-select
              [options]="sizeOptions"
              [value]="size()"
              (valueChange)="size.set($event ?? 'md')"
              aria-label="Size"
          /></label>
          <ruby-switch [(checked)]="round">Round</ruby-switch>
          <ruby-switch [(checked)]="tweakLoading">Loading</ruby-switch>
          <ruby-switch [(checked)]="tweakDisabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <button
            rubyIconButton
            [variant]="variant()"
            [size]="size()"
            [round]="round()"
            [loading]="tweakLoading()"
            [disabled]="tweakDisabled()"
            [icon]="settings"
            aria-label="Settings"
          ></button>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
})
export class ActIconButtonPage {
  protected readonly icons = [
    { icon: rubyCopy, label: 'Copy' },
    { icon: rubyHeart, label: 'Like' },
    { icon: rubyBell, label: 'Notifications' },
    { icon: rubyMoreHorizontal, label: 'More' },
  ];
  protected readonly plus = rubyPlus;
  protected readonly settings = rubySettings;
  protected readonly copy = rubyCopy;
  protected readonly trash = rubyTrash2;
  protected readonly bell = rubyBell;
  protected readonly busy = signal(false);

  protected readonly variant = signal<RubyButtonVariant>('ghost');
  protected readonly size = signal<RubyButtonSize>('md');
  protected readonly round = signal(false);
  protected readonly tweakLoading = signal(false);
  protected readonly tweakDisabled = signal(false);
  protected readonly variantOptions = pickOptions<RubyButtonVariant>([
    'ghost',
    'secondary',
    'primary',
    'danger',
  ]);
  protected readonly sizeOptions = pickOptions<RubyButtonSize>(['sm', 'md', 'lg']);

  protected run(): void {
    this.busy.set(true);
    setTimeout(() => this.busy.set(false), 1800);
  }
}
