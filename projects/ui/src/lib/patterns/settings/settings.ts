import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { NgpDescription, NgpFormField, NgpLabel } from 'ng-primitives/form-field';

import { RubyAutoSkeleton } from '../../feedback/auto-skeleton/auto-skeleton';
import { RubySection } from '../../layout/section';
import { RubySurface } from '../../layout/surface';

/**
 * - `stacked`: heading and description above the card.
 * - `aside`: heading in a left column on wide containers, the card on the right (stacks when narrow).
 */
export type RubySettingsLayout = 'stacked' | 'aside';

/**
 * A titled group of settings rows: a page section (`ruby-section`) whose rows share one −1
 * card with hairlines between them. `loading` turns the controls into skeleton bones.
 *
 *   <ruby-settings-section heading="Notifications" description="Where we reach you.">
 *     <ruby-settings-row label="Email" description="A daily digest."><ruby-switch [(checked)]="mail" /></ruby-settings-row>
 *   </ruby-settings-section>
 */
@Component({
  selector: 'ruby-settings-section',
  imports: [RubySection, RubySurface, RubyAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-settings' },
  template: `
    <ruby-section
      size="sm"
      [heading]="heading()"
      [description]="description()"
      [layout]="layout()"
    >
      <div
        class="ruby-settings-card"
        rubySurface="-1"
        [rubySkeleton]="loading()"
        ><ng-content
      /></div>
    </ruby-section>
  `,
  styleUrl: './settings.scss',
})
export class RubySettingsSection {
  readonly heading = input.required<string>();
  readonly description = input<string>();
  readonly layout = input<RubySettingsLayout>('stacked');
  /** Draws the controls as skeleton bones (the auto skeleton); labels stay readable. */
  readonly loading = input(false, { transform: booleanAttribute });
}

/**
 * One setting: label and description on the left, one control on the right. The row is an
 * ng-primitives form field, so a projected switch, checkbox, select or slider is labelled and
 * described by it.
 *
 *   <ruby-settings-row label="Compact mode" description="Fit more rows on screen.">
 *     <ruby-switch [(checked)]="compact" />
 *   </ruby-settings-row>
 */
@Component({
  selector: 'ruby-settings-row',
  imports: [NgpLabel, NgpDescription],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpFormField],
  host: { class: 'ruby-settings-row' },
  template: `
    <div
      class="ruby-settings-text"
      rubySkeletonSkip
    >
      <span
        ngpLabel
        class="ruby-settings-label"
        >{{ label() }}</span
      >
      @if (description()) {
        <span
          ngpDescription
          class="ruby-settings-desc"
          >{{ description() }}</span
        >
      }
    </div>
    <div class="ruby-settings-control"><ng-content /></div>
  `,
})
export class RubySettingsRow {
  readonly label = input.required<string>();
  readonly description = input<string>();
}

export const RubySettingsImports = [RubySettingsSection, RubySettingsRow] as const;
