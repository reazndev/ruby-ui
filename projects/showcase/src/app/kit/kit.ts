import { BreakpointObserver } from '@angular/cdk/layout';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { RubyToc, RubyTocItem } from '@reazndev/ruby-ui/navigation';
import { map } from 'rxjs';
import { LATEST_CHANGES } from '../pages/changelog/latest';
import { ScDocApi } from './doc-api';
import { ScDocExample } from './doc-example';
import { DocContent } from './doc-content';
import { ScPageChanges } from './page-changes';
import { PlaygroundValues, playgroundCode } from './playground';

/** Wide windows have room beside the column for the TOC or a playground's controls. */
const WIDE = '(min-width: 1600px)';

/** The anchor id of a section, from its title. */
function sectionId(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

@Component({
  selector: 'sc-page',
  imports: [ScDocApi, RubyToc, ScPageChanges],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (wide() && tocItems().length >= 2) {
      <div class="margin">
        <ruby-toc
          #toc
          look="progress"
          [items]="tocItems()"
          [class.aside]="playgroundInMargin()"
          [attr.data-travel]="travel()"
          [attr.inert]="playgroundInMargin() ? '' : null"
        />
      </div>
    }
    <header>
      <h1>{{ title() }}</h1>
      @if (lede()) { <p>{{ lede() }}</p> }
    </header>
    <ng-content />
    @let api = doc()?.api;
    @if (api && api.length) {
      <section class="api" [id]="apiId">
        <h2>{{ apiTitle }}</h2>
        <sc-doc-api [groups]="api" />
      </section>
    }
    @if (reference.error()) {
      <p role="status">The examples are still interactive. <button (click)="reference.reload()">Retry loading code and API</button></p>
    }
    @if (change; as c) {
      <sc-page-changes [path]="path" [date]="c.date" />
    }
  `,
  styles: `
    :host { position: relative; display: flex; flex-direction: column; gap: 44px; min-width: 0; max-width: var(--doc-width); margin-inline: auto; }
    /*
     * The margin beside the column, shared with playground controls (ScSection .aside): one at a
     * time. Both stick at --margin-top, where the first TOC label lines up with the title's cap height.
     */
    :host { --margin-top: 22px; }
    .margin { position: absolute; inset-block: 0; left: calc(100% + var(--margin-gap)); width: var(--margin-width); }
    ruby-toc {
      position: sticky;
      top: var(--margin-top);
      margin-top: -2px;
      transition: opacity var(--t-enter) var(--ease-out), translate var(--t-enter) var(--ease-out), visibility 0s;
    }
    /* Steps aside the way the page travels: up while scrolling down, down while scrolling up. */
    ruby-toc.aside {
      opacity: 0;
      visibility: hidden;
      translate: 0 -12px;
      transition: opacity var(--t-enter) var(--ease-out), translate var(--t-enter) var(--ease-out), visibility 0s var(--t-enter);
    }
    ruby-toc.aside[data-travel='down'] { translate: 0 12px; }
    header { margin-bottom: -16px; }
    h1, h2, p { margin: 0; }
    h1 { font-size: clamp(30px, 3vw, 38px); font-weight: 700; letter-spacing: -0.035em; line-height: 1.15; }
    h2 { margin-bottom: 24px; font-size: 26px; font-weight: 650; letter-spacing: -0.025em; }
    p { margin-top: 9px; color: var(--fg-2); font-size: 16px; line-height: 1.55; max-width: 72ch; }
    .api { min-width: 0; }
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
  protected readonly path = inject(ActivatedRoute).snapshot.routeConfig?.path ?? '';
  private readonly content = inject(DocContent);
  readonly reference = this.content.reference;
  readonly doc = this.content.doc;

  protected readonly apiTitle = 'API reference';
  protected readonly apiId = sectionId(this.apiTitle);
  protected readonly wide = toSignal(inject(BreakpointObserver).observe(WIDE).pipe(map((state) => state.matches)), {
    initialValue: false,
  });
  private readonly sections = contentChildren(forwardRef(() => ScSection), { descendants: true });
  protected readonly tocItems = computed<RubyTocItem[]>(() => [
    ...this.sections().flatMap((section) => {
      const label = section.title();
      return label ? [{ id: sectionId(label), label }] : [];
    }),
    ...(this.doc()?.api?.length ? [{ id: this.apiId, label: this.apiTitle }] : []),
  ]);
  private readonly toc = viewChild('toc', { read: ElementRef<HTMLElement> });
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly playgrounds = new Set<HTMLElement>();
  /** A playground's controls have the margin, so the TOC steps aside. */
  protected readonly playgroundInMargin = signal(false);
  /** Which way the page content last moved: up while scrolling down. */
  protected readonly travel = signal<'up' | 'down'>('up');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      let lastY = this.scroller().scrollTop;
      let frame = 0;
      const check = () => {
        frame = 0;
        const y = this.scroller().scrollTop;
        if (y !== lastY) this.travel.set(y > lastY ? 'up' : 'down');
        lastY = y;
        this.playgroundInMargin.set(this.marginTaken());
      };
      const schedule = () => (frame ||= requestAnimationFrame(check));
      // Capture: the page scrolls in the sidebar's panel, whose scroll events never reach the window.
      addEventListener('scroll', schedule, { passive: true, capture: true });
      addEventListener('resize', schedule, { passive: true });
      destroyRef.onDestroy(() => {
        cancelAnimationFrame(frame);
        removeEventListener('scroll', schedule, { capture: true });
        removeEventListener('resize', schedule);
      });
    });
  }

  /** Lets a playground's controls claim the margin while its example is beside the TOC. */
  trackPlayground(layout: HTMLElement): () => void {
    this.playgrounds.add(layout);
    return () => this.playgrounds.delete(layout);
  }

  /** The element the page scrolls in: the sidebar's panel, or the document on phones. */
  private scroller(): Element {
    const doc = this.host.ownerDocument;
    let el = this.host.parentElement;
    while (el && !/(auto|scroll)/.test(getComputedStyle(el).overflowY)) el = el.parentElement;
    return el ?? doc.scrollingElement ?? doc.documentElement;
  }

  private marginTaken(): boolean {
    const toc = this.toc()?.nativeElement;
    if (!toc) return false;
    const { top, height } = toc.getBoundingClientRect();
    // The TOC's spot while stuck, with a gap below so it leaves before the controls reach it.
    const scroller = this.scroller();
    const edge = scroller === this.host.ownerDocument.scrollingElement ? 0 : scroller.getBoundingClientRect().top;
    const spotTop = edge + (parseFloat(getComputedStyle(toc).top) || top);
    const spotBottom = spotTop + height + 48;
    return [...this.playgrounds].some((layout) => {
      const box = layout.getBoundingClientRect();
      return box.top < spotBottom && box.bottom > spotTop;
    });
  }

  protected readonly change = LATEST_CHANGES[this.path];
}

/**
 * The build extracts the contents of each section from the page template. Give a section `values`
 * to make it a playground: its controls move into a side panel and the code follows the values.
 */
@Component({
  selector: 'sc-section',
  imports: [ScDocExample, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.id]': 'id()' },
  template: `
    @if (title()) {
      <header>
        <h2>{{ title() }}</h2>
        @if (description()) { <p>{{ description() }}</p> }
      </header>
    }
    <ng-template #controls><ng-content select=".controls, .sig-controls, .tweak-controls, .ai-controls" /></ng-template>
    @if (!values()) { <ng-container [ngTemplateOutlet]="controls" /> }
    <div #layout class="layout" [class.playground]="values()">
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
    /* Wide windows have room for the controls in the margin beside the column. */
    @media ${WIDE} {
      .layout { position: relative; }
      .aside { position: absolute; inset-block: 0; left: calc(100% + var(--margin-gap)); width: 160px; }
      .aside ::ng-deep > .controls { position: sticky; top: var(--margin-top); flex-direction: column; align-items: stretch; gap: 14px; }
      .aside ::ng-deep > .controls > ruby-switch { display: flex; }
    }
  `,
})
export class ScSection {
  readonly title = input<string>();
  readonly description = input<string>();
  readonly values = input<PlaygroundValues>();
  protected readonly id = computed(() => {
    const title = this.title();
    return title ? sectionId(title) : null;
  });
  private readonly page = inject(ScPage, { optional: true });
  private readonly layout = viewChild.required<ElementRef<HTMLElement>>('layout');
  private defaults?: PlaygroundValues;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (!this.values() || !this.page) return;
      destroyRef.onDestroy(this.page.trackPlayground(this.layout().nativeElement));
    });
  }
  protected readonly source = computed(() => {
    const examples = this.page?.doc()?.examples;
    const example = examples?.[this.title() ?? ''] ?? examples?.['*'];
    const values = this.values();
    if (!values || !example?.playground) return example;
    this.defaults ??= values;
    return { html: playgroundCode(example.playground, values, this.defaults), ts: example.ts };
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
