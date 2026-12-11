import { Clipboard } from '@angular/cdk/clipboard';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RuCard, RuCardAction, RuChip, RuCopyButton, RuMeta, RuMetaItem, RuToaster, RuTooltipTrigger, ruLock, ruMoreHorizontal } from '@reazndev/ruby-ui';
import { BrowserState } from './browser-state';
import { LeursCommand, PREFIX, commandId, usage } from './model';

/** One command: what to type, what it does, its aliases and the permission it needs. */
@Component({
  selector: 'lr-command-card',
  imports: [RuCard, RuCardAction, RuCopyButton, RuChip, RuMeta, RuMetaItem, RuTooltipTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.id]': 'id()', '[class.flash]': 'state.flashed() === id()' },
  template: `
    <ru-card>
      <div ruCardHeader class="usage">
        @if (command().menu) {
          <span class="name">{{ command().path }}</span>
        } @else {
          <span class="name"><span class="sigil">{{ sigil() }}</span>{{ command().path }}</span>
          @for (a of command().args; track a.name) {
            <span class="arg" [class.req]="a.required">{{ a.required ? '<' + a.name + '>' : '[' + a.name + ']' }}</span>
          }
        }
      </div>
      <p class="desc">{{ command().description }}</p>
      @if (command().aliases.length) {
        <div class="aliases">
          @for (alias of command().aliases; track alias) {
            <button class="alias" type="button" [ruTooltip]="'Copy ' + prefix + alias" (click)="copyAlias(alias)">
              <ru-chip>{{ prefix }}{{ alias }}</ru-chip>
            </button>
          }
        </div>
      }
      @if (command().permission || command().menu) {
        <ru-meta ruCardFooter>
          @if (command().menu) {
            <span ruMetaItem [icon]="pointer">Context menu</span>
          }
          @if (command().permission) {
            <span ruMetaItem [icon]="lock">Needs {{ command().permission }}</span>
          }
        </ru-meta>
      }
      @if (!command().menu) {
        <button ruCardAction ruCopyButton variant="secondary" [value]="text()" [attr.aria-label]="'Copy ' + text()"></button>
      }
    </ru-card>
  `,
  styles: `
    :host { display: block; scroll-margin: 96px; }
    ru-card { height: 100%; --card-gap: 10px; }
    .usage { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 7px; min-height: 30px; padding-top: 4px;
      font: 550 14px/1.4 ui-monospace, 'SF Mono', 'JetBrains Mono', Menlo, monospace; color: var(--fg); }
    .name { font-weight: 650; }
    .sigil { color: var(--accent-fg); margin-right: 1px; }
    .arg { color: var(--fg-3); font-weight: 500; }
    .arg.req { color: var(--fg-2); }
    .desc { margin: 0; color: var(--fg-2); font-size: 14px; line-height: 1.5; }
    .aliases { display: flex; flex-wrap: wrap; gap: 6px; }
    ru-meta { margin-top: auto; }
    .alias { all: unset; cursor: pointer; border-radius: 999px; }
    .alias ru-chip { font-family: ui-monospace, 'SF Mono', Menlo, monospace; font-size: 12px; transition: filter var(--t-hover) ease-out; }
    .alias:hover ru-chip { filter: brightness(1.06); }
    .alias:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
    :host(.flash) ru-card { animation: flash calc(1600ms * var(--speed)) ease-out; }
    @keyframes flash {
      0%, 30% { filter: drop-shadow(0 0 0 transparent) drop-shadow(0 0 14px color-mix(in oklab, var(--accent-fg) 45%, transparent)); }
      100% { filter: none; }
    }
  `,
})
export class LrCommandCard {
  readonly command = input.required<LeursCommand>();
  protected readonly state = inject(BrowserState);
  private readonly clipboard = inject(Clipboard);
  private readonly toaster = inject(RuToaster);
  protected readonly prefix = PREFIX;
  protected readonly lock = ruLock;
  protected readonly pointer = ruMoreHorizontal;
  protected readonly id = computed(() => commandId(this.command()));
  protected readonly sigil = computed(() => (this.state.mode() === 'slash' ? '/' : PREFIX));
  protected readonly text = computed(() => usage(this.command(), this.state.mode()));

  protected copyAlias(alias: string): void {
    this.clipboard.copy(PREFIX + alias);
    this.toaster.show({ title: `Copied ${PREFIX}${alias}`, status: 'success', duration: 1800 });
  }
}
