import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuCitation, RuCitationSource } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

const SOURCES: RuCitationSource[] = [
  {
    title: 'Corundum: properties and varieties',
    href: 'https://www.mindat.org/min-1136.html',
    snippet: 'Ruby is the red gem variety of corundum, its colour coming mainly from chromium replacing aluminium in the crystal.',
  },
  {
    title: 'How synthetic rubies are grown',
    href: 'https://en.wikipedia.org/wiki/Verneuil_method',
    site: 'Wikipedia',
    snippet: 'The Verneuil flame-fusion process, developed in 1902, was the first commercially successful way to make synthetic gemstones.',
  },
  {
    title: 'The first working laser used a ruby crystal',
    href: 'https://www.nature.com/articles/187493a0',
    snippet: 'Optical maser action in ruby, reported by T. H. Maiman in 1960.',
  },
  { title: 'Internal style guide: naming colours', snippet: 'Ruby 700 is pinned to #a50f18 so the brand never drifts.' },
];

@Component({
  selector: 'sc-ai-citation-page',
  imports: [SC_KIT, RuCitation],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Citations" lede="Inline markers for an answer's sources. Rest on one (or focus it) for a card with the site, title, the passage it relies on and the address.">
      <sc-section title="In an answer">
        <div class="answer">
          <p>
            Ruby is the red variety of the mineral corundum<ru-citation [index]="1" [source]="sources[0]" />; the colour comes
            from chromium. Synthetic rubies have been grown since 1902<ru-citation [index]="2" [source]="sources[1]" />, and
            the first working laser in 1960 used a ruby crystal<ru-citation [index]="3" [source]="sources[2]" />.
            Our brand ruby is pinned to one hex value<ru-citation [index]="4" [source]="sources[3]" />.
          </p>
          <div class="sources">
            @for (s of sources; track s.title; let i = $index) {
              <ru-citation look="chip" [index]="i + 1" [source]="s" />
            }
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .answer { max-width: 620px; color: var(--fg); font-size: 15px; }
    .answer p { margin: 0; line-height: 1.65; }
    .sources { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
  `,
})
export class AiCitationPage {
  protected readonly sources = SOURCES;
}
