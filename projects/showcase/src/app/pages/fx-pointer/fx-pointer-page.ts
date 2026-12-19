import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RubySpotlight } from '@reazndev/ruby-ui/effects';
import { rubyArrowUpRight } from '@reazndev/ruby-ui/icons';
import { FX_IMPORTS } from '@showcase/pages/fx-shared/fx';

@Component({
  selector: 'sc-fx-pointer-page',
  imports: [FX_IMPORTS, RubySpotlight],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Spotlight"
      lede="A soft light follows the pointer over a surface. Off on touch."
    >
      <sc-section>
        <article
          class="fx-card project"
          rubyShape
          rubyLayer="-1"
          rubySpotlight
        >
          <b>Ruby Labs</b>
          <span class="fx-muted">Design system and motion for a tactile product.</span>
          <span class="link">Open <ruby-icon [icon]="rubyArrowUpRight" /></span>
        </article>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .project {
        width: 100%;
        max-width: 260px;
        min-height: 150px;
        padding: 22px;
        justify-content: flex-end;
        box-sizing: border-box;
      }
      .link {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        color: var(--accent-fg);
        font-weight: 500;
      }
    `,
  ],
})
export class FxPointerPage {
  protected readonly rubyArrowUpRight = rubyArrowUpRight;
}
