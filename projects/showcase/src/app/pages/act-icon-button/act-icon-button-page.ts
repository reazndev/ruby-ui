import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButtonSize, RubyButtonVariant, RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import {
  rubyBell,
  rubyCopy,
  rubyHeart,
  rubyMoreHorizontal,
  rubyPlus,
  rubySettings,
  rubyTrash2,
} from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-icon-button-page',
  imports: [SC_KIT, RubyIconButton, RubySegmented, RubyToggle, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Icon button" lede="A ghost square by default; add round for a circle. Always with an accessible name.">
      <sc-versions>
        <sc-version name="Default" label="Ghost square">
          @for (i of icons; track i.label) {
            <button rubyIconButton [icon]="i.icon" [aria-label]="i.label"></button>
          }
        </sc-version>
        <sc-version name="Option" label="Secondary round">
          @for (i of icons; track i.label) {
            <button rubyIconButton variant="secondary" round [icon]="i.icon" [aria-label]="i.label"></button>
          }
          <button rubyIconButton variant="primary" round [icon]="plus" aria-label="New"></button>
        </sc-version>
      </sc-versions>

      <sc-section title="Variants">
        <button rubyIconButton variant="ghost" [icon]="settings" aria-label="Ghost"></button>
        <button rubyIconButton variant="secondary" [icon]="settings" aria-label="Secondary"></button>
        <button rubyIconButton variant="primary" round [icon]="plus" aria-label="Primary"></button>
        <button rubyIconButton variant="danger" round [icon]="trash" aria-label="Danger"></button>
      </sc-section>

      <sc-section title="Sizes">
        <button rubyIconButton size="sm" variant="secondary" [icon]="settings" aria-label="Small settings"></button>
        <button rubyIconButton variant="secondary" [icon]="settings" aria-label="Medium settings"></button>
        <button rubyIconButton size="lg" variant="secondary" [icon]="settings" aria-label="Large settings"></button>
        <button rubyIconButton size="sm" variant="primary" round [icon]="plus" aria-label="Small new"></button>
        <button rubyIconButton variant="primary" round [icon]="plus" aria-label="Medium new"></button>
        <button rubyIconButton size="lg" variant="primary" round [icon]="plus" aria-label="Large new"></button>
      </sc-section>

      <sc-section title="Loading and disabled">
        <button rubyIconButton variant="secondary" [icon]="copy" aria-label="Copy" [loading]="busy()" (click)="run()"></button>
        <button rubyIconButton variant="danger" round [icon]="trash" aria-label="Delete" [loading]="busy()" (click)="run()"></button>
        <button rubyIconButton [icon]="bell" aria-label="Notifications" disabled></button>
        <button rubyIconButton variant="secondary" [icon]="bell" aria-label="Notifications" disabled></button>
      </sc-section>

      <sc-section title="Tweak">
        <div class="controls">
          <ruby-segmented [value]="variant()" (valueChange)="variant.set($event ?? 'ghost')" aria-label="Variant">
            <button rubyToggle="ghost">Ghost</button>
            <button rubyToggle="secondary">Secondary</button>
            <button rubyToggle="primary">Primary</button>
            <button rubyToggle="danger">Danger</button>
          </ruby-segmented>
          <ruby-segmented [value]="size()" (valueChange)="size.set($event ?? 'md')" aria-label="Size">
            <button rubyToggle="sm">Sm</button>
            <button rubyToggle="md">Md</button>
            <button rubyToggle="lg">Lg</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="round">Round</ruby-switch>
          <ruby-switch [(checked)]="tweakLoading">Loading</ruby-switch>
          <ruby-switch [(checked)]="tweakDisabled">Disabled</ruby-switch>
        </div>
        <div class="tweak">
          <div class="stage">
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
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .tweak { display: flex; flex-direction: column; gap: 16px; width: 100%; }
    .stage { display: flex; align-items: center; min-height: 44px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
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

  protected run(): void {
    this.busy.set(true);
    setTimeout(() => this.busy.set(false), 1800);
  }
}
