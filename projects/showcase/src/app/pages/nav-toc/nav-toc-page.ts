import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuToc, RuTocItem } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-nav-toc-page',
  imports: [SC_KIT, RuToc],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Table of contents" lede="Section links that follow the scroll.">
      <sc-section title="Follows the scroll">
        <div class="doc">
          <ru-toc [items]="sections" [scrollRoot]="article" />
          <article #article>
            @for (s of sections; track s.id) {
              <section>
                <h3 [id]="s.id" [class.sub]="s.level === 2">{{ s.label }}</h3>
                <p>Layers, paint and motion come from tokens, so a theme or speed change applies everywhere at once.</p>
                <p>Every surface is drawn by one shape engine with G2 corners.</p>
              </section>
            }
          </article>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    sc-section { max-width: 640px; }
    .doc { display: grid; grid-template-columns: minmax(0, 150px) minmax(0, 1fr); gap: 16px; width: 100%; height: 280px; }
    ru-toc { align-self: start; }
    article { overflow: auto; padding-right: 8px; overscroll-behavior: contain; }
    h3 { margin: 0 0 6px; font-size: 15px; }
    h3.sub { font-size: 13.5px; }
    p { margin: 0 0 8px; color: var(--fg-2); font-size: 13px; }
    section { padding-bottom: 12px; }
    @media (max-width: 520px) { .doc { grid-template-columns: minmax(0, 110px) minmax(0, 1fr); } }
  `,
})
export class NavTocPage {
  protected readonly sections: RuTocItem[] = [
    { id: 'toc-intro', label: 'Introduction' },
    { id: 'toc-layers', label: 'Layers' },
    { id: 'toc-paint', label: 'Paint', level: 2 },
    { id: 'toc-shape', label: 'Shape engine' },
    { id: 'toc-corners', label: 'Inverted corners', level: 2 },
    { id: 'toc-motion', label: 'Motion' },
  ];
}
