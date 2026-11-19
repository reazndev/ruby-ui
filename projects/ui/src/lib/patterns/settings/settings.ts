import { ChangeDetectionStrategy, Component, ElementRef, ViewEncapsulation, input, viewChild } from '@angular/core';
import { NgpDescription, NgpFormField, NgpLabel } from 'ng-primitives/form-field';
import { RuLayer, RuShape, tabsShape } from '../../foundations/shape';

/**
 * - `stacked`: heading and description above the card.
 * - `aside`: heading in a left column on wide containers, the card on the right (stacks when narrow).
 * - `tab`: the heading sits in a tab joined to the card through two concave corners.
 */
export type RuSettingsLook = 'stacked' | 'aside' | 'tab';

/**
 * A titled group of settings rows. The section sits on the ground (0); its rows share one raised
 * (+1) card with hairlines between them.
 *
 *   <ru-settings-section heading="Notifications" description="Where we reach you.">
 *     <ru-settings-row label="Email" description="A daily digest."><ru-switch [(checked)]="mail" /></ru-settings-row>
 *   </ru-settings-section>
 */
@Component({
  selector: 'ru-settings-section',
  imports: [RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-settings', '[attr.data-look]': 'look()' },
  template: `
    <div class="ru-settings-inner">
      @if (look() !== 'tab') {
        <header class="ru-settings-head">
          <h2>{{ heading() }}</h2>
          @if (description()) {
            <p>{{ description() }}</p>
          }
        </header>
      }
      <div class="ru-settings-card" [ruShape]="look() === 'tab' ? tabs : ''" [ruShapeTarget]="tab()?.nativeElement" ruLayer="1">
        @if (look() === 'tab') {
          <h2 #tab class="ru-settings-tab">{{ heading() }}</h2>
          @if (description()) {
            <p class="ru-settings-lede">{{ description() }}</p>
          }
        }
        <ng-content />
      </div>
    </div>
  `,
  styleUrl: './settings.scss',
})
export class RuSettingsSection {
  readonly heading = input.required<string>();
  readonly description = input<string>();
  readonly look = input<RuSettingsLook>('stacked');

  protected readonly tabs = tabsShape;
  protected readonly tab = viewChild<ElementRef<HTMLElement>>('tab');
}

/**
 * One setting: label and description on the left, one control on the right. The row is an
 * ng-primitives form field, so a projected switch, checkbox, select or slider is labelled and
 * described by it.
 *
 *   <ru-settings-row label="Compact mode" description="Fit more rows on screen.">
 *     <ru-switch [(checked)]="compact" />
 *   </ru-settings-row>
 */
@Component({
  selector: 'ru-settings-row',
  imports: [NgpLabel, NgpDescription],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpFormField],
  host: { class: 'ru-settings-row' },
  template: `
    <div class="ru-settings-text">
      <span ngpLabel class="ru-settings-label">{{ label() }}</span>
      @if (description()) {
        <span ngpDescription class="ru-settings-desc">{{ description() }}</span>
      }
    </div>
    <div class="ru-settings-control"><ng-content /></div>
  `,
})
export class RuSettingsRow {
  readonly label = input.required<string>();
  readonly description = input<string>();
}

export const RU_SETTINGS = [RuSettingsSection, RuSettingsRow] as const;
