import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyButton, RubyCopyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { provideRubyOverlays } from '@reazndev/ruby-ui/overlays';
import { RubyBreakpoints } from '@reazndev/ruby-ui/services';
import { BrowseCard } from '@showcase/browse/browse-card';
import { BrowseHero } from '@showcase/browse/browse-hero';
import { BrowseState } from '@showcase/browse/browse-state';
import { PREVIEWS } from '@showcase/browse/previews';
import { COLLECTIONS } from '@showcase/pages/catalog';

@Component({
  selector: 'sc-home-page',
  imports: [
    BrowseHero,
    BrowseCard,
    RubyButton,
    RubyCopyButton,
    RubyShape,
    RubyLayer,
    RubySegmented,
    RubyToggle,
  ],
  providers: [provideRubyOverlays({ scrollBehavior: 'reposition' })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let pages = browse.pages();
    <sc-browse-hero>
      <ruby-segmented
        [value]="browse.active()"
        (valueChange)="browse.choose($event)"
        aria-label="Collection"
      >
        @for (name of collections; track name) {
          <button [rubyToggle]="name">{{ name }}</button>
        }
      </ruby-segmented>
      <span
        class="count"
        aria-live="polite"
        >{{ pages.length }} {{ pages.length === 1 ? 'element' : 'elements' }}</span
      >
    </sc-browse-hero>

    <div class="dock">
      <div
        class="install"
        rubyShape
        rubyLayer="1"
      >
        <button
          rubyCopyButton
          variant="ghost"
          size="lg"
          [value]="install()"
          [attr.aria-label]="'Copy ' + install()"
        >
          <code>{{ install() }}</code>
        </button>
      </div>
    </div>

    <section
      class="grid"
      [class.core]="browse.active() === 'Core'"
      aria-label="Components"
    >
      @for (page of pages; track page.path) {
        <sc-browse-card
          [page]="page"
          [entry]="previews[page.path]"
        />
      } @empty {
        <div class="empty">
          <p>No matching components</p>
          <button
            rubyButton
            size="sm"
            (click)="browse.query.set('')"
            >Clear search</button
          >
        </div>
      }
    </section>
  `,
  styleUrl: './home-page.scss',
})
export class HomePage {
  protected readonly collections = COLLECTIONS;
  private readonly mobile = inject(RubyBreakpoints).isMobile;
  protected readonly install = computed(
    () => `npm ${this.mobile() ? 'i' : 'install'} @reazndev/ruby-ui`,
  );
  protected readonly browse = inject(BrowseState);
  protected readonly previews = PREVIEWS;
}
