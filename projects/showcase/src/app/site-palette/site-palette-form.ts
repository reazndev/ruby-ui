import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubyAnimateHeight } from '@reazndev/ruby-ui/effects';
import { RubySpinner } from '@reazndev/ruby-ui/feedback';
import { RubyField, RubyInput } from '@reazndev/ruby-ui/fields';
import { RubyIcon, rubyLink, rubyRotateCcw } from '@reazndev/ruby-ui/icons';

import { SitePalette } from './site-palette';

/**
 * The link field in the palette popover. Enter applies; while a site's palette is on, its ground
 * and accent sit where the link icon was and a reset button ends the field.
 */
@Component({
  selector: 'sc-site-palette-form',
  imports: [RubyField, RubyInput, RubyIcon, RubyIconButton, RubySpinner, RubyAnimateHeight],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form (submit)="submit($event)">
      <ruby-field>
        @if (palette(); as p) {
          <span
            class="swatches"
            aria-hidden="true"
          >
            <i [style.background]="p.bg"></i>
            <i [style.background]="p.accent ?? 'var(--accent)'"></i>
          </span>
        } @else {
          <ruby-icon [icon]="linkIcon" />
        }
        <input
          rubyInput
          type="text"
          inputmode="url"
          autocomplete="off"
          spellcheck="false"
          placeholder="Paste a site link"
          aria-label="Site link"
          [value]="draft()"
          (input)="draft.set($any($event.target).value)"
        />
        @if (loading()) {
          <ruby-spinner label="Reading the site's colors" />
        } @else if (palette()) {
          <button
            rubyIconButton
            type="button"
            size="sm"
            round
            [icon]="resetIcon"
            aria-label="Reset site colors"
            (click)="reset()"
          ></button>
        }
      </ruby-field>
    </form>
    <div
      rubyAnimateHeight
      role="status"
    >
      @if (message(); as m) {
        <p
          class="message"
          [class.error]="m.kind === 'error'"
          >{{ m.message }}</p
        >
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 320px;
      max-width: 100%;
    }
    .swatches {
      display: inline-flex;
      flex: none;
    }
    .swatches i {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      box-shadow: inset 0 0 0 1px var(--row-line);
    }
    .swatches i + i {
      margin-left: -4px;
    }
    .message {
      margin: 0;
      padding: 8px 4px 0;
      font-size: 13px;
      color: var(--fg-3);
    }
    .message.error {
      color: var(--danger-fg);
    }
  `,
})
export class SitePaletteForm {
  private readonly site = inject(SitePalette);
  protected readonly linkIcon = rubyLink;
  protected readonly resetIcon = rubyRotateCcw;
  protected readonly palette = this.site.palette;
  /** The link being read, else the applied one: the form is rebuilt each time the popover opens. */
  protected readonly draft = signal(this.startingDraft());
  protected readonly loading = computed(() => this.site.state().kind === 'loading');
  protected readonly message = computed(() => {
    const state = this.site.state();
    return state.kind === 'error' || state.kind === 'note' ? state : null;
  });

  constructor() {
    this.site.dismissMessage();
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (this.draft().trim() === '' || this.loading()) {
      return;
    }
    this.site.apply(this.draft()).catch(reportError);
  }

  protected reset(): void {
    this.draft.set('');
    this.site.reset();
  }

  private startingDraft(): string {
    const state = this.site.state();
    return state.kind === 'loading' ? state.url : (this.site.palette()?.url ?? '');
  }
}
