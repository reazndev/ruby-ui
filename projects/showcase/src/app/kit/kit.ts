import { BreakpointObserver } from '@angular/cdk/layout';
import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { RubyCodeBlock } from '@reazndev/ruby-ui/code-block';
import { RubyLazy } from '@reazndev/ruby-ui/layout';
import { RubyToc, type RubyTocItem } from '@reazndev/ruby-ui/navigation';
import { LATEST_CHANGES } from '@showcase/pages/changelog/latest';
import { map } from 'rxjs';

import { ScDocApi } from './doc-api';
import { DocContent } from './doc-content';
import { ScDocExample } from './doc-example';
import { ScPageChanges } from './page-changes';
import { playgroundCode, type PlaygroundValues } from './playground';

/** Wide windows have room beside the column for the TOC or a playground's controls. */
const WIDE = '(min-width: 1600px)';
/** Space between the TOC and the playground controls parked under it. */
const TOC_GAP = 40;
/**
 * The median height of an example frame with its code, in px. Frames below the first screen
 * render after the first paint and hold this much room until they have been measured once.
 */
const FRAME_HEIGHT = 470;

/** The anchor id of a section, from its title. */
function sectionId(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

@Component({
  selector: 'sc-page',
  // The title input would otherwise stay as a native title attribute: a tooltip over the whole page.
  host: {
    '[attr.title]': 'null',
    '[style.--toc-space.px]': 'tocSpace()',
    '[class.expand]': 'expand()',
  },
  imports: [ScDocApi, RubyToc, ScPageChanges, RubyLazy, RubyCodeBlock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (wide() && tocItems().length >= 2) {
      <div class="margin">
        <ruby-toc
          #toc
          look="progress"
          [items]="tocItems()"
        />
      </div>
    }
    <header>
      <h1>{{ title() }}</h1>
      @if (lede()) {
        <p>{{ lede() }}</p>
      }
    </header>
    <ng-content />
    @if (doc()?.imports; as imports) {
      <section
        class="import"
        [id]="importId"
      >
        <h2>{{ importTitle }}</h2>
        <ruby-code-block
          lang="ts"
          [lineNumbers]="false"
          [code]="imports"
        />
      </section>
    }
    @let api = doc()?.api;
    @if (api && api.length) {
      <section
        class="api"
        [id]="apiId"
      >
        <h2>{{ apiTitle }}</h2>
        <sc-doc-api
          *rubyLazy="0; key: 'api'"
          [groups]="api"
        />
      </section>
    }
    @if (content.needsReference() && reference.error()) {
      <p role="status"
        >The examples are still interactive.
        <button (click)="reference.reload()">Retry loading code and API</button></p
      >
    }
    @if (change; as c) {
      <sc-page-changes
        *rubyLazy="0; key: 'changes'"
        [path]="path"
        [date]="c.date"
      />
    }
  `,
  styles: `
    :host {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 44px;
      min-width: 0;
      max-width: var(--doc-width);
      margin-inline: auto;
    }
    /* Grows the column into the empty space on its left; the right edge and the margin column stay put. */
    :host(.expand) {
      --expand-extra: clamp(0px, (100cqi - var(--doc-width)) / 2 - var(--margin-gap), 360px);
      max-width: calc(var(--doc-width) + var(--expand-extra));
      margin-inline: max(0px, (100cqi - var(--doc-width)) / 2 - var(--expand-extra)) auto;
    }
    /*
     * The margin beside the column. The TOC sticks at --margin-top, where its first label lines up
     * with the title's cap height; playground controls (ScSection .aside) stick --toc-space below it.
     */
    :host {
      --margin-top: 22px;
    }
    .margin {
      position: absolute;
      inset-block: 0;
      left: calc(100% + var(--margin-gap));
      width: var(--margin-width);
    }
    ruby-toc {
      position: sticky;
      top: var(--margin-top);
      margin-top: -2px;
    }
    header {
      margin-bottom: -16px;
    }
    h1,
    h2,
    p {
      margin: 0;
    }
    h1 {
      font-size: clamp(1.875rem, 3vw, 2.375rem);
      font-weight: 700;
      letter-spacing: -0.035em;
      line-height: 1.15;
    }
    h2 {
      margin-bottom: 24px;
      font-size: 1.625rem;
      font-weight: 650;
      letter-spacing: -0.025em;
    }
    p {
      margin-top: 9px;
      color: var(--fg-2);
      font-size: 1rem;
      line-height: 1.55;
      max-width: 72ch;
    }
    .api {
      min-width: 0;
    }
    .import {
      min-width: 0;
    }
    :host ::ng-deep > :is(sc-section, sc-versions):first-of-type {
      --preview-height: 276px;
    }
    @media (max-width: 600px) {
      :host {
        gap: 36px;
      }
      p {
        font-size: 0.9375rem;
      }
    }
  `,
})
export class ScPage {
  readonly title = input.required<string>();
  readonly lede = input<string>();
  /** For pages whose demos are whole app screens: the column takes the free space on its left. */
  readonly expand = input(false, { transform: booleanAttribute });
  protected readonly path = inject(ActivatedRoute).snapshot.routeConfig?.path ?? '';
  protected readonly content = inject(DocContent);
  readonly reference = this.content.reference;
  // Kept views belong to their own route, not to the URL currently in the address bar.
  readonly doc = computed(() =>
    this.reference.hasValue() ? this.reference.value()[this.path] : undefined,
  );

  protected readonly importTitle = 'Import';
  protected readonly importId = sectionId(this.importTitle);
  protected readonly apiTitle = 'API reference';
  protected readonly apiId = sectionId(this.apiTitle);
  protected readonly wide = toSignal(
    inject(BreakpointObserver)
      .observe(WIDE)
      .pipe(map((state) => state.matches)),
    {
      initialValue: false,
    },
  );
  private readonly sections = contentChildren<ScSection>(
    forwardRef(() => ScSection),
    { descendants: true },
  );
  protected readonly tocItems = computed<RubyTocItem[]>(() => [
    ...this.sections().flatMap((section) => {
      const label = section.title();
      return label !== undefined && label !== '' ? [{ id: sectionId(label), label }] : [];
    }),
    ...(this.doc()?.imports !== undefined ? [{ id: this.importId, label: this.importTitle }] : []),
    ...((this.doc()?.api?.length ?? 0) > 0 ? [{ id: this.apiId, label: this.apiTitle }] : []),
  ]);
  private readonly toc = viewChild<unknown, ElementRef<HTMLElement>>('toc', { read: ElementRef });
  /** The TOC's height plus the gap above playground controls, so they park under it. */
  protected readonly tocSpace = signal(0);

  protected readonly change = LATEST_CHANGES[this.path];

  constructor() {
    effect((onCleanup) => {
      const toc = this.toc()?.nativeElement;
      if (!toc) {
        this.tocSpace.set(0);
        return;
      }
      const observer = new ResizeObserver(([entry]) =>
        this.tocSpace.set(entry.borderBoxSize[0].blockSize + TOC_GAP),
      );
      observer.observe(toc);
      onCleanup(() => observer.disconnect());
    });
  }
}

/**
 * The build extracts the contents of each section from the page template. Give a section `values`
 * to make it a playground: its controls move into a side panel and the code follows the values.
 */
@Component({
  selector: 'sc-section',
  imports: [ScDocExample, NgTemplateOutlet, RubyLazy],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.id]': 'id()', '[attr.title]': 'null' },
  template: `
    @if (title()) {
      <header>
        <h2>{{ title() }}</h2>
        @if (description()) {
          <p>{{ description() }}</p>
        }
      </header>
    }
    <ng-template #controls
      ><ng-content select=".controls, .sig-controls, .tweak-controls, .ai-controls"
    /></ng-template>
    @if (!values()) {
      <ng-container [ngTemplateOutlet]="controls" />
    }
    <div
      class="layout"
      [class.playground]="values()"
    >
      <sc-doc-example
        *rubyLazy="frameHeight; key: 'frame ' + (id() ?? '')"
        [source]="source()"
        [changed]="changed()"
        (resetRequested)="resetRequested.emit()"
      >
        <div class="body"><ng-content /></div>
      </sc-doc-example>
      @if (values()) {
        <div class="aside"><ng-container [ngTemplateOutlet]="controls" /></div>
      }
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-width: 0;
      gap: 16px;
    }
    h2 {
      margin: 0;
      font-size: 1.375rem;
      font-weight: 650;
      line-height: 1.25;
      letter-spacing: -0.02em;
    }
    p {
      margin: 6px 0 0;
      font-size: 0.9375rem;
      line-height: 1.5;
      color: var(--fg-2);
    }
    :host ::ng-deep > :is(.controls, .sig-controls, .tweak-controls, .ai-controls) {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 16px;
      min-width: 0;
      margin: 0;
    }
    .body {
      min-width: 0;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 16px;
    }
    .body ::ng-deep > ruby-accordion {
      width: min(100%, 480px);
    }
    .layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 16px;
    }
    .aside {
      order: -1;
    }
    .aside ::ng-deep > .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 20px;
    }
    /* A labelled control: <label class="ctrl">Size <ruby-select … /></label>. */
    .aside ::ng-deep > .controls > .ctrl {
      display: inline-flex;
      align-items: center;
      gap: 10px;
    }
    /* Wide windows have room for the controls in the margin beside the column. */
    @media ${WIDE} {
      .layout {
        position: relative;
      }
      .aside {
        position: absolute;
        inset-block: 0;
        left: calc(100% + var(--margin-gap));
        width: 180px;
      }
      .aside ::ng-deep > .controls {
        position: sticky;
        top: calc(var(--margin-top) + var(--toc-space, 0px));
        flex-direction: column;
        align-items: stretch;
        gap: 14px;
      }
      /*
       * At the end of its section the controls get pushed up toward the TOC. Their timeline's top
       * edge is the spot they stick at, so they fade out in the gap and never cover the TOC. Without
       * scroll timelines the animation would end at once and hide them, hence the @supports.
       */
      @supports (animation-timeline: view()) {
        .aside ::ng-deep > .controls {
          animation: sc-controls-leave linear both;
          animation-timeline: view(block calc(var(--margin-top) + var(--toc-space, 0px)) auto);
          animation-range: exit 0px exit 32px;
        }
      }
      .aside ::ng-deep > .controls > :is(ruby-switch, .ctrl) {
        display: flex;
        justify-content: space-between;
      }
    }
    @keyframes sc-controls-leave {
      to {
        opacity: 0;
        visibility: hidden;
      }
    }
  `,
})
export class ScSection {
  readonly title = input<string>();
  readonly description = input<string>();
  readonly values = input<PlaygroundValues>();
  /** The demo's state was changed by using it; the stage then offers Reset, which emits `resetRequested`. */
  readonly changed = input(false);
  readonly resetRequested = output();
  protected readonly id = computed(() => {
    const title = this.title();
    return title !== undefined && title !== '' ? sectionId(title) : null;
  });
  private readonly page = inject(ScPage, { optional: true });
  private defaults?: PlaygroundValues;
  protected readonly frameHeight = FRAME_HEIGHT;

  private readonly requiredNames = computed(
    () =>
      new Set(
        this.page
          ?.doc()
          ?.api?.flatMap((group) => group.members)
          .filter((m) => m.required === true)
          .map((m) => m.name),
      ),
  );

  protected readonly source = computed(() => {
    const examples = this.page?.doc()?.examples;
    const example = examples?.[this.title() ?? ''] ?? examples?.['*'];
    const values = this.values();
    if (!values || example?.playground === undefined || example.playground === '') {
      return example;
    }
    this.defaults ??= values;
    const required = this.requiredNames();
    return {
      html: playgroundCode(example.playground, values, this.defaults, required),
      ts: example.ts,
    };
  });
}

@Component({
  selector: 'sc-versions',
  imports: [ScDocExample, NgTemplateOutlet, RubyLazy],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.id]': 'id()', '[attr.title]': 'null' },
  template: `
    <ng-template #grid
      ><div class="grid"><ng-content /></div
    ></ng-template>
    @if (nested) {
      <ng-container [ngTemplateOutlet]="grid" />
    } @else {
      <sc-doc-example
        *rubyLazy="frameHeight; key: 'versions ' + (id() ?? '')"
        [source]="page?.doc()?.examples?.['@versions']"
      >
        <ng-container [ngTemplateOutlet]="grid" />
      </sc-doc-example>
    }
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
      gap: 22px;
    }
    :host(:is(.stack, .wide, .one)) .grid {
      grid-template-columns: minmax(0, 1fr);
    }
  `,
})
/** @public Angular imports this component by name from SC_KIT (NG3004). */
export class ScVersions {
  readonly id = input<string>();
  protected readonly nested = inject(ScSection, { optional: true });
  protected readonly page = inject(ScPage, { optional: true });
  protected readonly frameHeight = FRAME_HEIGHT;
}

@Component({
  selector: 'sc-version',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="label"
      ><b>{{ name() }}</b> {{ label() }}</div
    >
    <div class="stage"><ng-content /></div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 12px;
      min-width: 0;
    }
    .label {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 6px;
      font-size: 0.8125rem;
      color: var(--fg-3);
    }
    .label b {
      color: var(--fg);
      font-weight: 600;
    }
    .stage:has(> app-auth-form) {
      align-items: flex-start;
      align-content: flex-start;
    }
    .stage {
      flex: 1;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 16px;
      min-width: 0;
      padding: var(--stage-pad, 0);
    }
  `,
})
/** @public Angular imports this component by name from SC_KIT (NG3004). */
export class ScVersion {
  readonly name = input.required<string>();
  readonly label = input.required<string>();
}

/** Pages wrap the section bodies after the first in RubyLazy; the docs build strips it from the shown code. */
export const SC_KIT = [ScPage, ScSection, ScVersions, ScVersion, RubyLazy] as const;
