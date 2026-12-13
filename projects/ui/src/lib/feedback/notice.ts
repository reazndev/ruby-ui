import { ChangeDetectionStrategy, Component, Directive, computed, input } from '@angular/core';
import { RubyShape } from '../foundations/shape';
import { RubyIcon, RubyIconData } from '../icons';
import { RUBY_STATUS_ICON, RubyStatus } from './status';
import type { RubyAlertVariant } from './alert';

@Directive({ host: { '[attr.data-status]': 'status()' } })
export abstract class RubyNotice {
  readonly status = input<RubyStatus>('info');
  readonly icon = input<RubyIconData>();
  protected readonly shownIcon = computed(() => this.icon() ?? RUBY_STATUS_ICON[this.status()]);
}

@Component({
  selector: 'ruby-notice-body',
  imports: [RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [RubyShape],
  host: { 'data-layer': '-1', '[attr.data-variant]': 'variant()' },
  template: `
    @if (variant() === 'banner') {
      <span class="disc"><ruby-icon [icon]="icon()" /></span>
    } @else {
      <ruby-icon class="icon" [icon]="icon()" [badge]="variant() === 'block'" />
    }
    <div class="text">
      @if (heading() && variant() === 'block') {
        <b class="heading">{{ heading() }}</b>
      }
      <div class="body"><ng-content /></div>
    </div>
    <span class="action"><ng-content select="[rubyNoticeAction]" /></span>
    <ng-content select="[rubyNoticeClose]" />
  `,
  styleUrl: './notice.scss',
})
export class RubyNoticeBody {
  readonly variant = input.required<RubyAlertVariant | 'banner'>();
  readonly icon = input.required<RubyIconData>();
  readonly heading = input<string>();
}
