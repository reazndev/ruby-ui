import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Sample panel content shared by the navigation pages: a usage table, a readme and a diff. */
@Component({
  selector: 'sc-nav-usage',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <table>
      <thead
        ><tr><th></th><th>Agent</th><th class="n">Runs</th><th class="n">Tokens</th></tr></thead
      >
      <tbody>
        <tr
          ><td class="ix">1</td><td>codex</td><td class="n">24</td><td class="n">1,483,200</td></tr
        >
        <tr><td class="ix">2</td><td>cursor</td><td class="n">12</td><td class="n">642,800</td></tr>
        <tr
          ><td class="ix">3</td><td>opencode</td><td class="n">8</td><td class="n">318,400</td></tr
        >
      </tbody>
    </table>
  `,
  styles: `
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
      font-variant-numeric: tabular-nums;
    }
    th {
      text-align: left;
      font-weight: 500;
      color: var(--fg-3);
      padding: 8px;
    }
    td {
      padding: 8px;
      border-top: 1px solid var(--row-line);
    }
    .n {
      text-align: right;
    }
    .ix {
      color: var(--fg-3);
      width: 1%;
    }
  `,
})
/** @public Angular imports this component by name from NAV_DEMO (NG3004). */
export class NavUsage {}

@Component({
  selector: 'sc-nav-readme',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h3>Ruby components</h3>
    <p
      >Angular and SCSS components built on ng-primitives. Every color, layer and duration comes
      from tokens.</p
    >
  `,
  styles: `
    :host {
      display: grid;
      gap: 8px;
      padding: 10px 8px;
    }
    h3 {
      margin: 0;
      font-size: 15px;
    }
    p {
      margin: 0;
      color: var(--fg-2);
      font-size: 13px;
    }
  `,
})
/** @public Angular imports this component by name from NAV_DEMO (NG3004). */
export class NavReadme {}

@Component({
  selector: 'sc-nav-diff',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>export function clamp(n, min, max) {{ '{' }}</div>
    <div class="del">- return n;</div>
    <div class="add">+ return Math.min(Math.max(n, min), max);</div>
    <div>{{ '}' }}</div>
  `,
  styles: `
    :host {
      display: grid;
      gap: 2px;
      padding-top: 8px;
      font-size: 13px;
      font-variant-numeric: tabular-nums;
      overflow-x: auto;
    }
    div {
      padding: 3px 8px;
      border-radius: 6px;
      white-space: pre;
    }
    .add {
      background: color-mix(in oklab, var(--green-700) 14%, transparent);
    }
    .del {
      background: color-mix(in oklab, var(--ruby-700) 14%, transparent);
    }
  `,
})
/** @public Angular imports this component by name from NAV_DEMO (NG3004). */
export class NavDiff {}

export const NAV_DEMO = [NavUsage, NavReadme, NavDiff] as const;
