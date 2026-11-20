import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Showcase page layout. Use one per page:
 *
 *   <sc-page title="Text input" lede="One short line.">
 *     <sc-versions>
 *       <sc-version name="Well" label="default">…demo…</sc-version>
 *       <sc-version name="Floating label" label="option">…demo…</sc-version>
 *     </sc-versions>
 *     <sc-section title="States">…</sc-section>
 *   </sc-page>
 */
@Component({
  selector: 'sc-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header>
      <h1>{{ title() }}</h1>
      @if (lede()) {
        <p>{{ lede() }}</p>
      }
    </header>
    <ng-content />
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 40px; max-width: 1180px; }
    h1 { margin: 0; font-size: 28px; font-weight: 650; letter-spacing: -0.02em; }
    p { margin: 6px 0 0; color: var(--fg-2); font-size: 14px; }
  `,
})
export class ScPage {
  readonly title = input.required<string>();
  readonly lede = input<string>();
}

/** A titled block on a page. */
@Component({
  selector: 'sc-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (title()) {
      <h2>{{ title() }}</h2>
    }
    <div class="body"><ng-content /></div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 14px; }
    h2 { margin: 0; font-size: 13px; font-weight: 600; color: var(--fg-3); }
    .body { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
  `,
})
export class ScSection {
  readonly title = input<string>();
}

/** Grid of the options a component keeps, one `sc-version` tile each. `id` becomes the element id. */
@Component({
  selector: 'sc-versions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.id]': 'id()' },
  template: `<ng-content />`,
  styles: `
    :host { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr)); gap: 16px; }
  `,
})
export class ScVersions {
  readonly id = input<string>();
}

/**
 * One option: its name, a short label, and a stage that holds the live demo. The stage sizes to
 * its content; `--stage-pad` overrides its padding.
 */
@Component({
  selector: 'sc-version',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="label"><b>{{ name() }}</b> {{ label() }}</div>
    <div class="stage"><ng-content /></div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
    .label { min-height: 28px; display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--fg-3); }
    .label b { color: var(--fg); font-weight: 650; }
    .stage {
      flex: 1;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 16px;
      min-height: 140px;
      padding: var(--stage-pad, 20px 16px);
      box-sizing: border-box;
      border-radius: var(--r-card, 20px);
      box-shadow: inset 0 0 0 1px var(--row-line);
    }
  `,
})
export class ScVersion {
  readonly name = input.required<string>();
  readonly label = input.required<string>();
}

export const SC_KIT = [ScPage, ScSection, ScVersions, ScVersion] as const;
