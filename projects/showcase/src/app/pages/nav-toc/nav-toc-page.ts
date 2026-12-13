import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyToc, RubyTocItem } from '@reazndev/ruby-ui/navigation';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-nav-toc-page',
  imports: [SC_KIT, RubyToc, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Table of contents" lede="Section links that follow the scroll.">
      <sc-section title="Follows the scroll">
        <div class="controls">
          <ruby-switch [(checked)]="nested">Subsections</ruby-switch>
        </div>
        <div class="doc">
          <ruby-toc [items]="shown()" [scrollRoot]="article" />
          <article #article>
            @for (s of shown(); track s.id) {
              <section>
                <h3 [id]="s.id" [class.sub]="s.level === 2">{{ s.label }}</h3>
                <p>Layers, paint and motion come from tokens, so a theme or speed change applies everywhere at once.</p>
                <p>Every surface is drawn by one shape engine with G2 corners.</p>
              </section>
            }
          </article>
        </div>
      </sc-section>

      <sc-section title="Progress">
        <div class="doc">
          <ruby-toc look="progress" [items]="progress" [scrollRoot]="progressArticle" />
          <article #progressArticle>
            @for (s of progress; track s.id) {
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
    .controls { display: flex; align-items: center; gap: 14px; width: 100%; }
    .doc { display: grid; grid-template-columns: minmax(0, 150px) minmax(0, 1fr); gap: 16px; width: 100%; height: 280px; }
    ruby-toc { align-self: start; }
    article { overflow: auto; padding-right: 8px; overscroll-behavior: contain; }
    h3 { margin: 0 0 6px; font-size: 15px; }
    h3.sub { font-size: 13.5px; }
    p { margin: 0 0 8px; color: var(--fg-2); font-size: 13px; }
    section { padding-bottom: 12px; }
    @media (max-width: 520px) { .doc { grid-template-columns: minmax(0, 110px) minmax(0, 1fr); } }
  `,
})
export class NavTocPage {
  protected readonly nested = signal(true);
  private readonly sections: RubyTocItem[] = [
    { id: 'toc-intro', label: 'Introduction' },
    { id: 'toc-layers', label: 'Layers' },
    { id: 'toc-paint', label: 'Paint', level: 2 },
    { id: 'toc-shape', label: 'Shape engine' },
    { id: 'toc-corners', label: 'Inverted corners', level: 2 },
    { id: 'toc-motion', label: 'Motion' },
  ];
  protected readonly progress: RubyTocItem[] = this.sections.map((s) => ({ ...s, id: s.id.replace('toc-', 'toc-progress-') }));
  protected readonly shown = computed(() =>
    this.nested() ? this.sections : this.sections.filter((s) => s.level !== 2),
  );
}
