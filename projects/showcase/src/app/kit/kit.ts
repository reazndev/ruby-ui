import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RuButton, ruCheck } from '@ruby/ui';
import { SC_PAGE_PATH, ScPicks } from './picks';

/** The path of the page being rendered: from the picks scan, else from the active route. */
function injectPagePath(): string {
  return (
    inject(SC_PAGE_PATH, { optional: true }) ?? inject(ActivatedRoute, { optional: true })?.snapshot.routeConfig?.path ?? ''
  );
}

/**
 * Showcase page layout. Use one per page:
 *
 *   <sc-page title="Button" lede="One short line.">
 *     <sc-versions>
 *       <sc-version name="A" label="Soft cap">…demo…</sc-version>
 *       <sc-version name="B" label="Glass">…demo…</sc-version>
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

  readonly path = injectPagePath();
  private groups = 0;

  constructor() {
    inject(ScPicks).beginPage(this.path);
  }

  /** Index for the next `sc-versions` on this page, in template order. */
  nextGroupIndex(): number {
    return this.groups++;
  }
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

/**
 * Grid of competing versions of one component, so the user can pick one. Each group holds one
 * pick. `id` names the group; it defaults to its index on the page, so give an id when a page's
 * groups can change order.
 */
@Component({
  selector: 'sc-versions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  styles: `
    :host { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr)); gap: 16px; }
  `,
})
export class ScVersions implements OnInit {
  readonly id = input<string>();

  private readonly picks = inject(ScPicks);
  private readonly section = inject(ScSection, { optional: true });
  private readonly page = inject(ScPage, { optional: true });
  private readonly index = this.page?.nextGroupIndex() ?? 0;

  readonly path = this.page?.path ?? injectPagePath();
  readonly key = computed(() => `${this.path}#${this.id() ?? this.index}`);
  readonly picked = computed(() => this.picks.picks()[this.key()]);

  ngOnInit(): void {
    const label = this.id() ?? this.section?.title() ?? (this.index ? `#${this.index + 1}` : '');
    this.picks.addGroup(this.path, this.key(), label);
  }

  register(name: string, label: string): void {
    this.picks.addVersion(this.path, this.key(), { name, label });
  }

  toggle(name: string): void {
    this.picks.toggle(this.key(), name);
  }
}

/**
 * One version: a letter, a two-word label, a pick toggle, and a stage that holds the live demo.
 * The stage sizes to its content; `--stage-pad` overrides its padding.
 */
@Component({
  selector: 'sc-version',
  imports: [RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.picked]': 'picked()' },
  template: `
    <div class="label">
      <span><b>{{ name() }}</b> {{ label() }}</span>
      @if (group) {
        <button
          ruButton
          size="sm"
          [variant]="picked() ? 'primary' : 'ghost'"
          [icon]="check"
          [attr.aria-pressed]="picked()"
          [attr.aria-label]="(picked() ? 'Unpick ' : 'Pick ') + name()"
          (click)="group.toggle(name())"
        >
          {{ picked() ? 'Picked' : 'Pick' }}
        </button>
      }
    </div>
    <div class="stage"><ng-content /></div>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
    .label { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 28px; font-size: 12px; color: var(--fg-3); }
    .label b { color: var(--fg); font-weight: 650; margin-right: 4px; }
    .label button:not([aria-pressed='true']) { color: var(--fg-3); }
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
      transition: box-shadow var(--t-hover) var(--ease-out);
    }
    :host(.picked) .stage { box-shadow: inset 0 0 0 1.5px color-mix(in oklab, var(--accent-fg), transparent 35%); }
  `,
})
export class ScVersion implements OnInit {
  readonly name = input.required<string>();
  readonly label = input.required<string>();

  protected readonly group = inject(ScVersions, { optional: true });
  protected readonly picked = computed(() => this.group?.picked() === this.name());
  protected readonly check = ruCheck;

  ngOnInit(): void {
    this.group?.register(this.name(), this.label());
  }
}

export const SC_KIT = [ScPage, ScSection, ScVersions, ScVersion] as const;
