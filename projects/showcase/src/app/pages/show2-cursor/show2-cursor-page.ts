import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  RuCursor,
  RuCursorTrail,
  RuCursorTrailVariant,
  RuCursorVariant,
  RuField,
  RuInput,
  RuShapeClip,
  ruArrowUpRight,
  ruHeart,
  ruMove,
  ruMusic,
  ruPlus,
  ruSearch,
  ruSparkles,
  ruStar,
  ruZap,
} from '@ruby/ui';
import { SHOW2_IMPORTS } from '../show2-shared/show2';

const COVERS = Array.from({ length: 8 }, (_, i) => `sig/cover-${i + 1}.jpg`);

@Component({
  selector: 'sc-show2-cursor-page',
  imports: [SHOW2_IMPORTS, RuCursor, RuCursorTrail, RuField, RuInput, RuShapeClip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Cursor" lede="A follower that reacts to what it is over, and trails that follow the pointer. Mouse only.">
      <sc-section title="Follower">
        <sc-versions id="follower">
          @for (v of cursors; track v.name) {
            <sc-version [name]="v.name" [label]="v.label">
              <div class="region" ruShape ruLayer="1" [ruCursor]="v.variant">
                <a class="work" href="#" data-cursor-label="View" (click)="$event.preventDefault()">
                  <span class="cover" ruShape><img ruShapeClip src="sig/cover-3.jpg" alt="Project cover" /></span>
                  <span>Ruby Labs <ru-icon [icon]="arrow" /></span>
                </a>
                <div class="row">
                  <button ruButton variant="primary" size="sm" [icon]="plus">Add</button>
                  <button ruIconButton round [icon]="heart" aria-label="Like"></button>
                  <button ruIconButton round [icon]="star" aria-label="Star"></button>
                </div>
                <ru-field>
                  <ru-icon [icon]="search" />
                  <input ruInput placeholder="Search" aria-label="Search" />
                </ru-field>
              </div>
            </sc-version>
          }
        </sc-versions>
      </sc-section>

      <sc-section title="Trail">
        <sc-versions id="trail">
          @for (v of trails; track v.name) {
            <sc-version [name]="v.name" [label]="v.label">
              <div class="pad" ruShape ruLayer="-2">
                <ru-icon class="hint" [icon]="move" />
                <ru-cursor-trail [variant]="v.variant" [images]="covers" [icons]="icons" />
              </div>
            </sc-version>
          }
        </sc-versions>
      </sc-section>
    </sc-page>
  `,
  styles: `
    sc-versions { width: 100%; }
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
    .cover img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .work span { display: inline-flex; align-items: center; gap: 4px; }
    .work ru-icon { color: var(--fg-3); }
    .row { display: flex; align-items: center; gap: 8px; }
    .pad {
      position: relative;
      display: grid;
      place-items: center;
      width: 100%;
      height: 260px;
      border-radius: var(--r-card);
      overflow: hidden;
    }
    .hint { font-size: 22px; color: var(--fg-3); opacity: 0.6; }
  `,
})
export class Show2CursorPage {
  protected readonly covers = COVERS;
  protected readonly icons = [ruHeart, ruStar, ruSparkles, ruZap, ruMusic];
  protected readonly arrow = ruArrowUpRight;
  protected readonly plus = ruPlus;
  protected readonly heart = ruHeart;
  protected readonly star = ruStar;
  protected readonly search = ruSearch;
  protected readonly move = ruMove;
  protected readonly cursors: { name: string; label: string; variant: RuCursorVariant }[] = [
    { name: 'A', label: 'Lagging ring', variant: 'ring' },
    { name: 'B', label: 'Snap highlight', variant: 'snap' },
    { name: 'C', label: 'Ruby comet', variant: 'comet' },
  ];
  protected readonly trails: { name: string; label: string; variant: RuCursorTrailVariant }[] = [
    { name: 'A', label: 'Photo trail', variant: 'photo' },
    { name: 'B', label: 'Icon chips', variant: 'chip' },
    { name: 'C', label: 'Ring stamps', variant: 'stamp' },
  ];
}
