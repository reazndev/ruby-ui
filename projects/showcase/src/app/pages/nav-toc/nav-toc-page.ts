import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyToc, type RubyTocItem, type RubyTocLook } from '@reazndev/ruby-ui/navigation';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

const sections = (prefix: string): RubyTocItem[] => [
  { id: `${prefix}-intro`, label: 'Introduction' },
  { id: `${prefix}-layers`, label: 'Layers' },
  { id: `${prefix}-paint`, label: 'Paint', level: 2 },
  { id: `${prefix}-shape`, label: 'Shape engine' },
  { id: `${prefix}-corners`, label: 'Inverted corners', level: 2 },
  { id: `${prefix}-motion`, label: 'Motion' },
];

@Component({
  selector: 'sc-nav-toc-page',
  imports: [SC_KIT, RubyToc, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Table of contents"
      lede="Section links that follow the scroll."
    >
      <sc-section title="Follows the scroll">
        <div class="doc">
          <ruby-toc
            [items]="nested"
            [scrollRoot]="nestedRoot"
          />
          <article #nestedRoot>
            @for (s of nested; track s.id) {
              <section>
                <h3
                  [id]="s.id"
                  [class.sub]="s.level === 2"
                  >{{ s.label }}</h3
                >
                <p
                  >Layers, paint and motion come from tokens, so a theme or speed change applies
                  everywhere at once.</p
                >
                <p>Every surface is drawn by one shape engine with G2 corners.</p>
              </section>
            }
          </article>
        </div>
      </sc-section>
      <sc-section title="Without subsections">
        <ng-container *rubyLazy>
          <div class="doc">
            <ruby-toc
              [items]="flat"
              [scrollRoot]="flatRoot"
            />
            <article #flatRoot>
              @for (s of flat; track s.id) {
                <section>
                  <h3
                    [id]="s.id"
                    [class.sub]="s.level === 2"
                    >{{ s.label }}</h3
                  >
                  <p
                    >Layers, paint and motion come from tokens, so a theme or speed change applies
                    everywhere at once.</p
                  >
                  <p>Every surface is drawn by one shape engine with G2 corners.</p>
                </section>
              }
            </article>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Progress">
        <ng-container *rubyLazy>
          <div class="doc">
            <ruby-toc
              look="progress"
              [items]="progress"
              [scrollRoot]="progressArticle"
            />
            <article #progressArticle>
              @for (s of progress; track s.id) {
                <section>
                  <h3
                    [id]="s.id"
                    [class.sub]="s.level === 2"
                    >{{ s.label }}</h3
                  >
                  <p
                    >Layers, paint and motion come from tokens, so a theme or speed change applies
                    everywhere at once.</p
                  >
                  <p>Every surface is drawn by one shape engine with G2 corners.</p>
                </section>
              }
            </article>
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ look: look() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="lookOptions"
              [value]="look()"
              (valueChange)="look.set($event ?? 'thumb')"
              aria-label="Look"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <div class="doc">
            <ruby-toc
              [look]="look()"
              [items]="play"
              [scrollRoot]="playArticle"
            />
            <article #playArticle>
              @for (s of play; track s.id) {
                <section>
                  <h3
                    [id]="s.id"
                    [class.sub]="s.level === 2"
                    >{{ s.label }}</h3
                  >
                  <p
                    >Layers, paint and motion come from tokens, so a theme or speed change applies
                    everywhere at once.</p
                  >
                  <p>Every surface is drawn by one shape engine with G2 corners.</p>
                </section>
              }
            </article>
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    sc-section {
      max-width: 640px;
    }
    .doc {
      display: grid;
      grid-template-columns: minmax(0, 150px) minmax(0, 1fr);
      gap: 16px;
      width: 100%;
      height: 280px;
    }
    ruby-toc {
      align-self: start;
    }
    article {
      overflow: auto;
      padding-right: 8px;
      overscroll-behavior: contain;
    }
    h3 {
      margin: 0 0 6px;
      font-size: 15px;
    }
    h3.sub {
      font-size: 13.5px;
    }
    p {
      margin: 0 0 8px;
      color: var(--fg-2);
      font-size: 13px;
    }
    section {
      padding-bottom: 12px;
    }
    @media (max-width: 520px) {
      .doc {
        grid-template-columns: minmax(0, 110px) minmax(0, 1fr);
      }
    }
  `,
})
export class NavTocPage {
  protected readonly nested = sections('nested');
  protected readonly flat = sections('flat').filter((s) => s.level !== 2);
  protected readonly progress = sections('progress');
  protected readonly play = sections('play');
  protected readonly look = signal<RubyTocLook>('thumb');
  protected readonly lookOptions = pickOptions<RubyTocLook>(['thumb', 'progress']);
}
