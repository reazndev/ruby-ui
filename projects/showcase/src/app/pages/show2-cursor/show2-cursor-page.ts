import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyField, RubyInput } from '@reazndev/ruby-ui/fields';
import {
  rubyArrowUpRight,
  rubyHeart,
  rubyMove,
  rubyMusic,
  rubyPlus,
  rubySearch,
  rubySparkles,
  rubyStar,
  rubyZap,
} from '@reazndev/ruby-ui/icons';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import {
  RubyCursor,
  RubyCursorTrail,
  type RubyCursorTrailVariant,
} from '@reazndev/ruby-ui/showpiece';
import { RubyShapeClip } from '@reazndev/ruby-ui/signature';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';
import { SHOW2_IMPORTS } from '@showcase/pages/show2-shared/show2';

const COVERS = Array.from({ length: 8 }, (_, i) => `sig/cover-${i + 1}.jpg`);

@Component({
  selector: 'sc-show2-cursor-page',
  imports: [
    SHOW2_IMPORTS,
    RubyCursor,
    RubyCursorTrail,
    RubyField,
    RubyInput,
    RubySelect,
    RubyShapeClip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Cursor"
      lede="A follower that reacts to what it is over, and trails that follow the pointer. Mouse only."
    >
      <sc-section title="Follower">
        <div
          class="region"
          rubyShape
          rubyLayer="-1"
          rubyCursor
        >
          <a
            class="work"
            href="#"
            data-cursor-label="View"
            (click)="$event.preventDefault()"
          >
            <span
              class="cover"
              rubyShape
              ><img
                rubyShapeClip
                src="sig/cover-3.jpg"
                alt="Project cover"
            /></span>
            <span>Ruby Labs <ruby-icon [icon]="arrow" /></span>
          </a>
          <div class="row">
            <button
              rubyButton
              variant="primary"
              size="sm"
              [icon]="plus"
              >Add</button
            >
            <button
              rubyIconButton
              round
              [icon]="heart"
              aria-label="Like"
            ></button>
            <button
              rubyIconButton
              round
              [icon]="star"
              aria-label="Star"
            ></button>
          </div>
          <ruby-field>
            <ruby-icon [icon]="search" />
            <input
              rubyInput
              placeholder="Search"
              aria-label="Search"
            />
          </ruby-field>
        </div>
      </sc-section>

      <sc-section title="Trail">
        <ng-container *rubyLazy>
          <sc-versions id="trail">
            @for (v of trails; track v.name) {
              <sc-version
                [name]="v.name"
                [label]="v.label"
              >
                <div
                  class="pad"
                  rubyShape
                  rubyLayer="-1"
                >
                  <ruby-icon
                    class="hint"
                    [icon]="move"
                  />
                  <ruby-cursor-trail
                    [variant]="v.variant"
                    [images]="covers"
                    [icons]="icons"
                  />
                </div>
              </sc-version>
            }
          </sc-versions>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ variant: variant(), max: max() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Variant
            <ruby-select
              [options]="variantOptions"
              [value]="variant()"
              (valueChange)="variant.set($event ?? 'photo')"
              aria-label="Variant"
          /></label>
          <label class="ctrl"
            >Max
            <ruby-select
              [options]="maxOptions"
              [value]="max()"
              (valueChange)="max.set($event ?? 8)"
              aria-label="Max"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <div
            class="pad"
            rubyShape
            rubyLayer="-1"
          >
            <ruby-icon
              class="hint"
              [icon]="move"
            />
            <ruby-cursor-trail
              [variant]="variant()"
              [max]="max()"
              [images]="covers"
              [icons]="icons"
            />
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    sc-versions {
      width: 100%;
    }
    .region {
      display: flex;
      flex-direction: column;
      gap: 14px;
      width: 100%;
      max-width: 300px;
      padding: 14px;
      border-radius: var(--r-card);
      box-sizing: border-box;
    }
    .work {
      display: flex;
      flex-direction: column;
      gap: 8px;
      color: var(--fg);
      text-decoration: none;
      font-size: 14px;
      font-weight: 600;
    }
    .cover {
      position: relative;
      display: block;
      height: 112px;
      border-radius: calc(var(--r-card) - 8px);
    }
    .cover img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .work span {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .work ruby-icon {
      color: var(--fg-3);
    }
    .row {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .pad {
      position: relative;
      display: grid;
      place-items: center;
      width: 100%;
      height: 260px;
      border-radius: var(--r-card);
      overflow: hidden;
    }
    .hint {
      font-size: 22px;
      color: var(--fg-3);
      opacity: 0.6;
    }
  `,
})
export class Show2CursorPage {
  protected readonly covers = COVERS;
  protected readonly icons = [rubyHeart, rubyStar, rubySparkles, rubyZap, rubyMusic];
  protected readonly arrow = rubyArrowUpRight;
  protected readonly plus = rubyPlus;
  protected readonly heart = rubyHeart;
  protected readonly star = rubyStar;
  protected readonly search = rubySearch;
  protected readonly move = rubyMove;
  protected readonly trails: Array<{
    name: string;
    label: string;
    variant: RubyCursorTrailVariant;
  }> = [
    { name: 'photo', label: 'Photo trail (default)', variant: 'photo' },
    { name: 'icon', label: 'Icon trail', variant: 'icon' },
  ];
  protected readonly variantOptions = pickOptions<RubyCursorTrailVariant>(['photo', 'icon']);
  protected readonly maxOptions: Array<RubyPickOption<number>> = [4, 8, 16].map((value) => ({
    value,
    label: String(value),
  }));
  protected readonly variant = signal<RubyCursorTrailVariant>('photo');
  protected readonly max = signal(8);
}
