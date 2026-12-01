import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, model, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  RU_DURATION,
  RuBadge,
  RuButton,
  RuCard,
  RuCheckbox,
  RuCollapsible,
  RuCollapsibleContent,
  RuCollapsibleTrigger,
  RuMotion,
  RuSelect,
  RuSurface,
  RuTone,
  ruArrowUpRight,
  ruEye,
  ruEyeOff,
} from '@reazndev/ruby-ui';
import { PAGES } from '../registry';
import { ReviewItem, ReviewStatus } from './items';
import { ScPagePreview } from './page-preview';

export const STATUS_LABEL: Record<ReviewStatus, string> = { pending: 'Pending', done: 'Done', partial: 'Partial', open: 'Open' };
const STATUS_TONE: Record<ReviewStatus, RuTone> = { pending: 'neutral', done: 'success', partial: 'warning', open: 'danger' };

/**
 * One request: a tick for the user, what was asked, what to check, and its page, which can open
 * inside the card. The page renders on first open and is destroyed once the card has closed.
 */
@Component({
  selector: 'sc-review-item',
  imports: [
    RouterLink,
    RuBadge,
    RuButton,
    RuCard,
    RuCheckbox,
    RuCollapsible,
    RuCollapsibleContent,
    RuCollapsibleTrigger,
    RuSelect,
    RuSurface,
    ScPagePreview,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article ruCard ruCollapsible [(open)]="open">
      <div class="head">
        <ru-checkbox [(checked)]="checked">{{ item().component }}</ru-checkbox>
        <span class="id">{{ item().id }}</span>
        <ru-badge [tone]="tone()">{{ statusLabel() }}</ru-badge>
      </div>
      <div class="text">
        <p class="request">{{ item().request }}</p>
        <p class="check">{{ item().check }}</p>
        @if (item().note; as note) {
          <p class="note">{{ note }}</p>
        }
      </div>
      @let path = current();
      @if (path !== undefined) {
        <div class="actions">
          <a ruButton variant="ghost" size="sm" [routerLink]="'/' + path" [iconEnd]="openIcon">Open page</a>
          <button ruButton variant="ghost" size="sm" ruCollapsibleTrigger [icon]="open() ? hideIcon : showIcon">
            {{ open() ? 'Hide' : 'Show here' }}
          </button>
        </div>
        <ru-collapsible-content motion="spring">
          @if (rendered()) {
            <div class="preview" ruSurface="0">
              @if (pageOptions().length > 1) {
                <ru-select class="pick" [options]="pageOptions()" [(value)]="current" aria-label="Page" />
              }
              <sc-page-preview [path]="path" />
            </div>
          }
        </ru-collapsible-content>
      }
    </article>
  `,
  styles: `
    :host { display: block; }
    article { --card-pad: 14px 16px; --card-gap: 0; }
    .head { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .head ru-checkbox { font-weight: 600; min-width: 0; }
    .id { color: var(--fg-3); font-size: 12px; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .head ru-badge { margin-left: auto; flex: none; }
    .text { display: flex; flex-direction: column; gap: 4px; margin: 6px 0 0 28px; max-width: 68ch; }
    p { margin: 0; }
    .request { color: var(--fg-3); font-size: 13px; }
    .check { color: var(--fg); font-size: 14px; }
    .note { color: var(--fg-2); font-size: 13px; }
    .actions { display: flex; flex-wrap: wrap; gap: 4px; margin: 8px 0 0 20px; }
    .preview { display: flex; flex-direction: column; gap: 16px; margin-top: 12px; padding: 24px; }
    .pick { align-self: flex-start; }
    @media (max-width: 560px) {
      .text { margin-left: 0; }
      .actions { margin-left: -8px; }
      .preview { padding: 16px; margin-inline: -8px; }
    }
  `,
})
export class ScReviewItem {
  readonly item = input.required<ReviewItem>();
  readonly checked = model(false);

  protected readonly open = signal(false);
  /** Stays true while the card closes, so the page leaves with the closing height. */
  protected readonly rendered = signal(false);

  protected readonly pageOptions = computed(() =>
    this.item()
      .paths.map((path) => PAGES.find((p) => p.path === path))
      .filter((page) => page !== undefined)
      .map((page) => ({ value: page.path, label: page.title })),
  );
  protected readonly current = linkedSignal<string | undefined>(() => this.pageOptions()[0]?.value);

  protected readonly tone = computed(() => STATUS_TONE[this.item().status]);
  protected readonly statusLabel = computed(() => STATUS_LABEL[this.item().status]);
  protected readonly openIcon = ruArrowUpRight;
  protected readonly showIcon = ruEye;
  protected readonly hideIcon = ruEyeOff;

  constructor() {
    const motion = inject(RuMotion);
    effect((onCleanup) => {
      if (this.open()) {
        this.rendered.set(true);
        return;
      }
      const timer = setTimeout(() => this.rendered.set(false), motion.ms(RU_DURATION.morph));
      onCleanup(() => clearTimeout(timer));
    });
  }
}
