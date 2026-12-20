import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  type ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubyAnimateHeight } from '@reazndev/ruby-ui/effects';
import { RubySpinner } from '@reazndev/ruby-ui/feedback';
import { RubyField, RubyInput } from '@reazndev/ruby-ui/fields';
import { RubyIcon, rubyLink, rubyRotateCcw } from '@reazndev/ruby-ui/icons';

import { SitePalette } from './site-palette';

declare global {
  interface Window {
    turnstile?: {
      render(element: HTMLElement, options: Record<string, unknown>): string;
      reset(id: string): void;
      remove(id: string): void;
    };
  }
}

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
      @if (siteKey) {
        <div #challenge></div>
      }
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

  private readonly doc = inject(DOCUMENT);
  protected readonly siteKey =
    this.doc.location.hostname === 'ui.rubylabs.design'
      ? this.doc.querySelector<HTMLMetaElement>('meta[name="turnstile-site-key"]')?.content
      : undefined;
  private readonly challenge = viewChild<ElementRef<HTMLElement>>('challenge');
  private token?: string;
  private resetChallenge?: () => void;

  constructor() {
    this.site.dismissMessage();
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const element = this.challenge()?.nativeElement;
      if (!element || (this.siteKey ?? '') === '') {
        return;
      }
      const win = this.doc.defaultView;
      if (!win) {
        return;
      }
      const render = () => {
        const api = win.turnstile;
        if (!api || destroy.destroyed) {
          return;
        }
        const id = api.render(element, {
          sitekey: this.siteKey,
          action: 'palette',
          size: 'flexible',
          callback: (token: string) => {
            this.token = token;
          },
          'expired-callback': () => {
            this.token = undefined;
          },
        });
        this.resetChallenge = () => {
          this.token = undefined;
          api.reset(id);
        };
        destroy.onDestroy(() => api.remove(id));
      };
      if (win.turnstile) {
        render();
        return;
      }
      const script = this.doc.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.onload = render;
      script.onerror = () =>
        this.site.state.set({ kind: 'error', message: 'Could not load verification' });
      this.doc.head.append(script);
      destroy.onDestroy(() => script.remove());
    });
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (this.draft().trim() === '' || this.loading()) {
      return;
    }
    if (this.token === undefined || this.token === '') {
      this.site.state.set({
        kind: 'error',
        message:
          (this.siteKey ?? '') !== ''
            ? 'Complete verification to continue'
            : 'Could not load verification',
      });
      return;
    }
    this.site.apply(this.draft(), this.token).catch(reportError);
    this.resetChallenge?.();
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
