import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  type RubyButtonGroupVariant,
  type RubyButtonSize,
  RubySplitButton,
} from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { rubyCalendar, rubyGlobe, RubyIcon, rubyZap } from '@reazndev/ruby-ui/icons';
import { RubyMenu, RubyMenuItem } from '@reazndev/ruby-ui/overlays';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import {
  ALIGN_OPTIONS,
  placementOf,
  type ScAlign,
  type ScSide,
  SIDE_OPTIONS,
} from '@showcase/kit/placement';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-act-split-button-page',
  imports: [SC_KIT, RubySplitButton, RubyMenu, RubyMenuItem, RubyIcon, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Split button"
      lede="An action joined to its menu by a hairline seam."
    >
      <sc-section title="Variants">
        <ruby-split-button
          [menu]="menu"
          menuLabel="More deploy options"
          (action)="last.set('Deploy')"
          >Deploy</ruby-split-button
        >
        <ruby-split-button
          variant="secondary"
          [menu]="menu"
          (action)="last.set('Export')"
          >Export</ruby-split-button
        >
      </sc-section>

      <sc-section title="Sizes and disabled">
        <ng-container *rubyLazy>
          <ruby-split-button
            size="sm"
            [menu]="menu"
            (action)="last.set('Save')"
            >Save</ruby-split-button
          >
          <ruby-split-button
            size="lg"
            [menu]="menu"
            (action)="last.set('Publish')"
            >Publish</ruby-split-button
          >
          <ruby-split-button
            disabled
            [menu]="menu"
            >Deploy</ruby-split-button
          >
          <ruby-split-button
            variant="secondary"
            disabled
            [menu]="menu"
            >Share</ruby-split-button
          >
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          placement: placement(),
          variant: variant(),
          size: size(),
          disabled: disabled(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Side
            <ruby-select
              [options]="sides"
              [value]="side()"
              (valueChange)="side.set($event ?? 'bottom')"
              aria-label="Side"
          /></label>
          <label class="ctrl"
            >Align
            <ruby-select
              [options]="aligns"
              [value]="align()"
              (valueChange)="align.set($event ?? 'end')"
              aria-label="Align"
          /></label>
          <label class="ctrl"
            >Variant
            <ruby-select
              [options]="variantOptions"
              [value]="variant()"
              (valueChange)="variant.set($event ?? 'primary')"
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
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-split-button
            [placement]="placement()"
            [variant]="variant()"
            [size]="size()"
            [disabled]="disabled()"
            [menu]="menu"
            (action)="last.set('Deploy')"
            >Deploy</ruby-split-button
          >
        </ng-container>
      </sc-section>

      <p
        class="last"
        aria-live="polite"
        >{{ last() }}</p
      >
    </sc-page>

    <ng-template #menu>
      <ruby-menu>
        @for (item of items; track item.label) {
          <button
            rubyMenuItem
            (click)="last.set(item.label)"
            ><ruby-icon [icon]="item.icon" />{{ item.label }}</button
          >
        }
      </ruby-menu>
    </ng-template>
  `,
  styles: `
    .last {
      margin: 0;
      min-height: 1em;
      font-size: 12px;
      color: var(--fg-3);
    }
  `,
})
export class ActSplitButtonPage {
  protected readonly sides = SIDE_OPTIONS;
  protected readonly side = signal<ScSide>('bottom');
  protected readonly aligns = ALIGN_OPTIONS;
  protected readonly align = signal<ScAlign>('end');
  protected readonly placement = computed(() => placementOf(this.side(), this.align()));
  protected readonly items = [
    { label: 'Deploy to production', icon: rubyZap },
    { label: 'Schedule deploy', icon: rubyCalendar },
    { label: 'Open preview', icon: rubyGlobe },
  ];
  protected readonly last = signal('');
  protected readonly variant = signal<RubyButtonGroupVariant>('primary');
  protected readonly size = signal<RubyButtonSize>('md');
  protected readonly disabled = signal(false);
  protected readonly variantOptions = pickOptions<RubyButtonGroupVariant>(['primary', 'secondary']);
  protected readonly sizeOptions = pickOptions<RubyButtonSize>(['sm', 'md', 'lg']);
}
