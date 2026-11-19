import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuToc, RuTocItem, RuTocVariant } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-nav-toc-page',
  imports: [SC_KIT, RuToc],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Table of contents" lede="Section links that follow the scroll.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="doc">
              <ru-toc [items]="itemsFor(v.name)" [scrollRoot]="article" [variant]="v.variant" />
              <article #article>
                @for (s of sections; track s.id) {
                  <section>
                    <h3 [id]="v.name + s.id" [class.sub]="s.level === 2">{{ s.label }}</h3>
                    <p>Layers, paint and motion come from tokens, so a theme or speed change applies everywhere at once.</p>
                    <p>Every surface is drawn by one shape engine with G2 corners.</p>
                  </section>
                }
              </article>
            </div>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `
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
    { id: 'intro', label: 'Introduction' },
    { id: 'layers', label: 'Layers' },
    { id: 'paint', label: 'Paint', level: 2 },
    { id: 'shape', label: 'Shape engine' },
    { id: 'corners', label: 'Inverted corners', level: 2 },
    { id: 'motion', label: 'Motion' },
  ];
  protected readonly versions: { name: string; label: string; variant: RuTocVariant }[] = [
    { name: 'A', label: 'Ruby rail', variant: 'rail' },
    { name: 'B', label: 'Raised pill', variant: 'pill' },
  ];
  private readonly cache = new Map<string, RuTocItem[]>();

  protected itemsFor(prefix: string): RuTocItem[] {
    if (!this.cache.has(prefix)) this.cache.set(prefix, this.sections.map((s) => ({ ...s, id: prefix + s.id })));
    return this.cache.get(prefix)!;
  }
}
