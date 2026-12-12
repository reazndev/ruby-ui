import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
  RuBreakpoints,
  RuButton,
  RuCopyButton,
  RuLayer,
  RuSegmented,
  RuShape,
  RuToggle,
  provideRuOverlays,
} from '@reazndev/ruby-ui';
import { BrowseCard } from '../../browse/browse-card';
import { BrowseHero } from '../../browse/browse-hero';
import { BrowseState } from '../../browse/browse-state';
import { PREVIEWS } from '../../browse/previews';
import { COLLECTIONS } from '../catalog';

@Component({
  selector: 'sc-home-page',
  imports: [BrowseHero, BrowseCard, RuButton, RuCopyButton, RuShape, RuLayer, RuSegmented, RuToggle],
  providers: [provideRuOverlays({ scrollBehavior: 'reposition' })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let pages = browse.pages();
    <sc-browse-hero>
      <ru-segmented [value]="browse.active()" (valueChange)="browse.choose($event)" aria-label="Collection">
        @for (name of collections; track name) {
          <button [ruToggle]="name">{{ name }}</button>
        }
      </ru-segmented>
      <span class="count" aria-live="polite">{{ pages.length }} {{ pages.length === 1 ? 'element' : 'elements' }}</span>
    </sc-browse-hero>

    <div class="dock">
      <div class="install" ruShape ruLayer="1">
        <button
          ruCopyButton
          variant="ghost"
          size="lg"
          [value]="install()"
          aria-label="Copy install command"
          [attr.aria-description]="install()"
        >
          <code>{{ install() }}</code>
        </button>
      </div>
    </div>

    <section class="grid" [class.core]="browse.active() === 'Core'" aria-label="Components">
      @for (page of pages; track page.path) {
        <sc-browse-card [page]="page" [entry]="previews[page.path]" />
      } @empty {
        <div class="empty">
          <p>No matching components</p>
          <button ruButton size="sm" (click)="browse.query.set('')">Clear search</button>
        </div>
      }
    </section>
  `,
  styleUrl: './home-page.scss',
})
export class HomePage {
  protected readonly collections = COLLECTIONS;
  private readonly mobile = inject(RuBreakpoints).isMobile;
  protected readonly install = computed(() => `npm ${this.mobile() ? 'i' : 'install'} @reazndev/ruby-ui`);
  protected readonly browse = inject(BrowseState);
  protected readonly previews = PREVIEWS;
}
