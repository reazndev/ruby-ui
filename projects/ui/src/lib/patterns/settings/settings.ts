import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, input } from '@angular/core';
import { NgpDescription, NgpFormField, NgpLabel } from 'ng-primitives/form-field';
import { RuAutoSkeleton } from '../../feedback/auto-skeleton/auto-skeleton';
import { RuSection } from '../../layout/section';
import { RuSurface } from '../../layout/surface';

/**
 * - `stacked`: heading and description above the card.
 * - `aside`: heading in a left column on wide containers, the card on the right (stacks when narrow).
 */
export type RuSettingsLayout = 'stacked' | 'aside';

/**
 * A titled group of settings rows: a page section (`ru-section`) whose rows share one raised (+1)
 * card with hairlines between them. `loading` turns the controls into skeleton bones.
 *
 *   <ru-settings-section heading="Notifications" description="Where we reach you.">
 *     <ru-settings-row label="Email" description="A daily digest."><ru-switch [(checked)]="mail" /></ru-settings-row>
 *   </ru-settings-section>
 */
@Component({
  selector: 'ru-settings-section',
  imports: [RuSection, RuSurface, RuAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-settings' },
  template: `
    <ru-section size="sm" [heading]="heading()" [description]="description()" [layout]="layout()">
      <div class="ru-settings-card" ruSurface="1" [ruSkeleton]="loading()"><ng-content /></div>
    </ru-section>
  `,
  styleUrl: './settings.scss',
})
export class RuSettingsSection {
  readonly heading = input.required<string>();
  readonly description = input<string>();
  readonly layout = input<RuSettingsLayout>('stacked');
  /** Draws the controls as skeleton bones (the auto skeleton); labels stay readable. */
  readonly loading = input(false, { transform: booleanAttribute });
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
    <div class="ru-settings-text" ruSkeletonSkip>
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
