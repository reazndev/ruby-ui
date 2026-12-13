import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { formatDate } from '../pages/changelog/changelog-data';
import { LATEST_CHANGES } from '../pages/changelog/latest';
import { ScDocApi } from './doc-api';
import { ScDocExample } from './doc-example';
import { DocContent } from './doc-content';
import { PlaygroundValues, playgroundCode } from './playground';

@Component({
  selector: 'sc-page',
  imports: [RouterLink, ScDocApi],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header>
      <h1>{{ title() }}</h1>
      @if (lede()) { <p>{{ lede() }}</p> }
    </header>
    <ng-content />
    @let api = doc()?.api;
    @if (api && api.length) {
      <section class="api">
        <h2>API reference</h2>
        <sc-doc-api [groups]="api" />
      </section>
    }
    @if (reference.error()) {
      <p role="status">The examples are still interactive. <button (click)="reference.reload()">Retry loading code and API</button></p>
    }
    @if (change; as c) {
      <a class="updated" routerLink="/changelog" [fragment]="c.id">Updated {{ c.label }} · {{ c.title }} <span aria-hidden="true">↗</span></a>
    }
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 44px; min-width: 0; max-width: var(--doc-width); margin-inline: auto; }
    header { margin-bottom: -16px; }
    h1, h2, p { margin: 0; }
    h1 { font-size: clamp(30px, 3vw, 38px); font-weight: 700; letter-spacing: -0.035em; line-height: 1.15; }
    h2 { margin-bottom: 24px; font-size: 26px; font-weight: 650; letter-spacing: -0.025em; }
    p { margin-top: 9px; color: var(--fg-2); font-size: 16px; line-height: 1.55; max-width: 72ch; }
    .api { min-width: 0; }
    .updated { align-self: flex-start; color: var(--fg-3); font-size: 13px; text-decoration: none; }
    .updated:hover { color: var(--fg); }
    .updated:focus-visible { outline: var(--focus-width) solid var(--focus); outline-offset: var(--focus-offset); }
    :host ::ng-deep > :is(sc-section, sc-versions):first-of-type { --preview-height: 276px; }
    @media (max-width: 600px) {
      :host { gap: 36px; }
      p { font-size: 15px; }
    }
  `,
})
export class ScPage {
  readonly title = input.required<string>();
  readonly lede = input<string>();
  private readonly path = inject(ActivatedRoute).snapshot.routeConfig?.path ?? '';
  private readonly content = inject(DocContent);
  readonly reference = this.content.reference;
  readonly doc = this.content.doc;

  protected readonly change = (() => {
    const latest = LATEST_CHANGES[this.path];
    return latest && { ...latest, label: formatDate(latest.date, true) };
  })();
}

/**
 * The build extracts the contents of each section from the page template. Give a section `values`
 * to make it a playground: its controls move into a side panel and the code follows the values.
 */
@Component({
  selector: 'sc-section',
  imports: [ScDocExample, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (title()) {
      <header>
        <h2>{{ title() }}</h2>
        @if (description()) { <p>{{ description() }}</p> }
      </header>
    }
    <ng-template #controls><ng-content select=".controls, .sig-controls, .tweak-controls, .ai-controls" /></ng-template>
    @if (!values()) { <ng-container [ngTemplateOutlet]="controls" /> }
    <div class="layout" [class.playground]="values()">
      <sc-doc-example [source]="source()">
        <div class="body"><ng-content /></div>
      </sc-doc-example>
      @if (values()) { <div class="aside"><ng-container [ngTemplateOutlet]="controls" /></div> }
    </div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; min-width: 0; gap: 16px; }
    h2 { margin: 0; font-size: 22px; font-weight: 650; line-height: 1.25; letter-spacing: -0.02em; }
    p { margin: 6px 0 0; font-size: 15px; line-height: 1.5; color: var(--fg-2); }
    :host ::ng-deep > :is(.controls, .sig-controls, .tweak-controls, .ai-controls) {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 16px;
      min-width: 0;
      margin: 0;
    }
    .body { min-width: 0; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px; }
    .body ::ng-deep > ruby-accordion { width: min(100%, 480px); }
    .layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
    .aside { order: -1; }
    .aside ::ng-deep > .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; }
    /* A labelled control: <label class="ctrl">Size <ruby-select … /></label>. */
    .aside ::ng-deep > .controls > .ctrl { display: inline-flex; align-items: center; gap: 10px; }
    /* Wide windows have room for the controls in the margin beside the column. */
    @media (min-width: 1600px) {
      .layout { position: relative; }
      .aside { position: absolute; inset-block: 0; left: calc(100% + 24px); width: 180px; }
      .aside ::ng-deep > .controls { position: sticky; top: 96px; flex-direction: column; align-items: stretch; gap: 14px; }
      .aside ::ng-deep > .controls > :is(ruby-switch, .ctrl) { display: flex; justify-content: space-between; }
    }
  `,
})
export class ScSection {
  readonly title = input<string>();
  readonly description = input<string>();
  readonly values = input<PlaygroundValues>();
  private readonly page = inject(ScPage, { optional: true });
  private defaults?: PlaygroundValues;
  protected readonly source = computed(() => {
    const examples = this.page?.doc()?.examples;
    const example = examples?.[this.title() ?? ''] ?? examples?.['*'];
    const values = this.values();
    if (!values || !example?.playground) return example;
    this.defaults ??= values;
    const required = new Set(this.page?.doc()?.api?.flatMap((group) => group.members).filter((m) => m.required).map((m) => m.name));
    return { html: playgroundCode(example.playground, values, this.defaults, required), ts: example.ts };
  });
}

@Component({
  selector: 'sc-versions',
  imports: [ScDocExample, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.id]': 'id()' },
  template: `
    <ng-template #grid><div class="grid"><ng-content /></div></ng-template>
    @if (nested) {
      <ng-container [ngTemplateOutlet]="grid" />
    } @else {
      <sc-doc-example [source]="page?.doc()?.examples?.['@versions']">
        <ng-container [ngTemplateOutlet]="grid" />
      </sc-doc-example>
    }
  `,
  styles: `
    :host { display: block; width: 100%; min-width: 0; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 22px; }
    :host(:is(.stack, .wide, .one)) .grid { grid-template-columns: minmax(0, 1fr); }
  `,
})
export class ScVersions {
  readonly id = input<string>();
  protected readonly nested = inject(ScSection, { optional: true });
  protected readonly page = inject(ScPage, { optional: true });
}

@Component({
  selector: 'sc-version',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="label"><b>{{ name() }}</b> {{ label() }}</div>
    <div class="stage"><ng-content /></div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
    .label { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px; font-size: 13px; color: var(--fg-3); }
    .label b { color: var(--fg); font-weight: 600; }
    .stage { flex: 1; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px; min-width: 0; padding: var(--stage-pad, 0); }
  `,
})
export class ScVersion {
  readonly name = input.required<string>();
  readonly label = input.required<string>();
}

export const SC_KIT = [ScPage, ScSection, ScVersions, ScVersion] as const;
