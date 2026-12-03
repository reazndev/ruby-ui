import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuBlockquote, RuMark, RuProse, RuProseSize, RuSegmented, RuToggle } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-disp-prose-page',
  imports: [SC_KIT, RuProse, RuBlockquote, RuMark, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Typography" lede="Prose styles for long-form HTML (docs, changelogs, rendered markdown), a pull-quote card with a notched badge, and a highlight that sweeps in when it scrolls into view.">
      <sc-section title="Prose">
        <div class="col">
        <ru-segmented [value]="size()" (valueChange)="size.set($event ?? 'md')" aria-label="Size">
          <button ruToggle="sm">Small</button>
          <button ruToggle="md">Medium</button>
          <button ruToggle="lg">Large</button>
        </ru-segmented>
        <article ruProse [size]="size()" class="doc">
          <h1>Shipping the shape engine</h1>
          <p>
            Every surface in Ruby is drawn by <strong>one SVG path function</strong>, so G2 corners and
            inverted corners match everywhere. This note covers <a href="#">how it redraws</a> and what it costs.
            Press <kbd>⌘</kbd> <kbd>K</kbd> to search the docs.
          </p>
          <h2>Why one engine</h2>
          <p>Before, every component shipped its own <code>clip-path</code>. Now a kind is a function from a box to an outline: <mark ruMark>components share geometry, not CSS tricks</mark>.</p>
          <ul>
            <li>Corners are smoothed with Figma's algorithm, smoothing 0.6.</li>
            <li>Concave corners mirror the same curve.</li>
            <li>Redraws batch per frame, one layout per frame however many shapes move.</li>
          </ul>
          <blockquote><p>Inverted corners are the cornerstone. Draw them with the engine, never with masks.</p></blockquote>
          <h3>Costs</h3>
          <table>
            <thead><tr><th>Case</th><th>Shapes</th><th>Frame time</th></tr></thead>
            <tbody>
              <tr><td>Idle page</td><td>140</td><td>0.0 ms</td></tr>
              <tr><td>Accordion opening</td><td>6</td><td>0.4 ms</td></tr>
              <tr><td>Window resize</td><td>140</td><td>2.1 ms</td></tr>
            </tbody>
          </table>
          <ol>
            <li>Measure every shape that resized.</li>
            <li>Paint them all.</li>
          </ol>
          <pre><code>animator.drive((now) =&gt; step(now), () =&gt; [shape]);</code></pre>
          <hr />
          <p><small>Last edited 1 December 2026.</small></p>
        </article>
        </div>
      </sc-section>

      <sc-section title="Pull quote">
        <ru-blockquote class="quote" cite="Ada Lovelace" source="Notes on the Analytical Engine, 1843">
          The engine weaves algebraical patterns just as the Jacquard loom weaves flowers and leaves.
        </ru-blockquote>
      </sc-section>

      <sc-section title="Highlights">
        <p class="m">
          Ship the <mark ruMark>smallest change that works</mark>, then <mark ruMark tone="info">measure</mark>,
          then <mark ruMark tone="success">iterate</mark>. Warnings use <mark ruMark tone="warning" [sweep]="false">amber</mark>.
        </p>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .col { display: grid; gap: 16px; width: 100%; justify-items: start; }
    .quote { max-width: 460px; }
    .m { margin: 0; font-size: 15px; line-height: 1.7; color: var(--fg-2); max-width: 60ch; }
  `,
})
export class DispProsePage {
  protected readonly size = signal<RuProseSize>('md');
}
