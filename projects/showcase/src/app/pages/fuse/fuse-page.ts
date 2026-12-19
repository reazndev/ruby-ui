import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  type ElementRef,
  input,
  signal,
  viewChildren,
} from '@angular/core';
import {
  RubyFuse,
  type RubyFuseOrientation,
  type RubyFuseOrigin,
  type RubyFusePaint,
  RubyInteractive,
  RubyLayer,
  RubyShape,
} from '@reazndev/ruby-ui';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

interface BoxItem {
  readonly id: number;
  readonly label: string;
  readonly on: boolean;
}

const TRAY_STYLES = `
    .tray {
      position: relative;
      display: inline-flex;
      flex-wrap: nowrap;
      gap: 4px;
      padding: 4px;
      border-radius: calc(var(--r-tip) + 4px);
      max-width: 100%;
    }
    .tray.vertical {
      flex-direction: column;
      min-width: 220px;
    }
    .tray.concave {
      --fuse-inset: 8px;
    }
    .tray.gapped {
      gap: 6px;
    }
    .box {
      position: relative;
      z-index: 1;
      min-width: 44px;
      height: 36px;
      padding: 0 14px;
      border: 0;
      border-radius: var(--r-tip);
      background: none;
      color: var(--fg-2);
      font: 500 13px/1 var(--font);
      cursor: pointer;
      transition: color var(--t-hover) var(--ease-out), scale var(--t-move) var(--ease-out);
    }
    .box:is([data-hover], [aria-pressed='true']) {
      color: var(--fg);
    }
    .box.primary {
      color: var(--pri-fg);
    }
    /* Labels sit over the fused pill, which does not move: no hover sink or press shift. */
    .box.ruby-interactive:is([data-hover], [data-hot], [data-press]) {
      transform: none;
    }
`;

const BOXES: BoxItem[] = [
  { id: 1, label: 'One', on: true },
  { id: 2, label: 'Two', on: true },
  { id: 3, label: 'Three', on: true },
  { id: 4, label: 'Four', on: false },
  { id: 5, label: 'Five', on: true },
];

/** A tray of toggle boxes; the on ones fuse into one shape. */
@Component({
  selector: 'sc-fuse-demo',
  imports: [RubyFuse, RubyShape, RubyLayer, RubyInteractive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="tray"
      [class.vertical]="orientation() === 'vertical'"
      [class.concave]="concave()"
      [class.gapped]="touchOnly()"
      rubyShape
      rubyLayer="-1"
    >
      <ruby-fuse
        [items]="boxEls()"
        [on]="boxOn()"
        [paint]="paint()"
        [orientation]="orientation()"
        [seam]="seam()"
        [maxGap]="touchOnly() ? 1 : maxInfinity"
      />
      @for (item of boxes(); track item.id) {
        <button
          #box
          type="button"
          class="box"
          rubyInteractive
          [class.primary]="paint() === 'primary' && item.on"
          [attr.aria-pressed]="item.on"
          (click)="toggle(item.id)"
        >
          {{ item.label }}
        </button>
      }
    </div>
  `,
  styles: [':host { display: inline-block; max-width: 100%; }', TRAY_STYLES],
})
class FuseDemo {
  readonly paint = input<RubyFusePaint>('control');
  readonly orientation = input<RubyFuseOrientation>('horizontal');
  readonly seam = input(false, { transform: booleanAttribute });
  readonly concave = input(false, { transform: booleanAttribute });
  readonly touchOnly = input(false, { transform: booleanAttribute });

  protected readonly maxInfinity = Infinity;
  protected readonly boxes = signal(BOXES);

  private readonly boxRefs = viewChildren<ElementRef<HTMLElement>>('box');
  protected readonly boxEls = computed(() => this.boxRefs().map((r) => r.nativeElement));
  protected readonly boxOn = computed(() => this.boxes().map((b) => b.on));

  protected toggle(id: number): void {
    this.boxes.update((list) => list.map((b) => (b.id === id ? { ...b, on: !b.on } : b)));
  }
}

@Component({
  selector: 'sc-fuse-page',
  imports: [
    SC_KIT,
    FuseDemo,
    RubyFuse,
    RubyShape,
    RubyLayer,
    RubyInteractive,
    RubySwitch,
    RubySelect,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Fuse"
      lede="Adjacent selections join into one shape."
    >
      <sc-section title="Paints">
        <sc-fuse-demo paint="control" />
      </sc-section>

      <sc-section title="Float paint">
        <ng-container *rubyLazy>
          <sc-fuse-demo paint="float" />
        </ng-container>
      </sc-section>

      <sc-section title="Primary paint">
        <ng-container *rubyLazy>
          <sc-fuse-demo paint="primary" />
        </ng-container>
      </sc-section>

      <sc-section title="Tint paint">
        <ng-container *rubyLazy>
          <sc-fuse-demo paint="tint" />
        </ng-container>
      </sc-section>

      <sc-section title="Column">
        <ng-container *rubyLazy>
          <sc-fuse-demo orientation="vertical" />
        </ng-container>
      </sc-section>

      <sc-section title="Seam">
        <ng-container *rubyLazy>
          <sc-fuse-demo seam />
        </ng-container>
      </sc-section>

      <sc-section title="Concave inset">
        <ng-container *rubyLazy>
          <sc-fuse-demo concave />
        </ng-container>
      </sc-section>

      <sc-section title="Touch only">
        <ng-container *rubyLazy>
          <sc-fuse-demo touchOnly />
        </ng-container>
      </sc-section>

      <sc-section title="Static pair with seam">
        <ng-container *rubyLazy>
          <div class="pair">
            <ruby-fuse
              [items]="[first, second]"
              seam
            />
            <button
              #first
              type="button"
              class="seg"
              rubyInteractive
              >Prev</button
            >
            <button
              #second
              type="button"
              class="seg"
              rubyInteractive
              >Next</button
            >
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          paint: paint(),
          orientation: orientation(),
          seam: seam(),
          maxGap: maxGap(),
          origin: origin(),
          duration: duration(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Paint
            <ruby-select
              [options]="paintOptions"
              [value]="paint()"
              (valueChange)="paint.set($event ?? 'control')"
              aria-label="Paint"
          /></label>
          <label class="ctrl"
            >Axis
            <ruby-select
              [options]="axisOptions"
              [value]="orientation()"
              (valueChange)="orientation.set($event ?? 'horizontal')"
              aria-label="Axis"
          /></label>
          <ruby-switch [(checked)]="seam">Seam</ruby-switch>
          <label class="ctrl"
            >Max gap
            <ruby-select
              [options]="maxGapOptions"
              [value]="maxGap()"
              (valueChange)="maxGap.set($event ?? maxGapOptions[0].value)"
              aria-label="Max gap"
          /></label>
          <label class="ctrl"
            >Origin
            <ruby-select
              [options]="originOptions"
              [value]="origin()"
              (valueChange)="origin.set($event ?? 'centre')"
              aria-label="Origin"
          /></label>
          <label class="ctrl"
            >Duration
            <ruby-select
              [options]="durationOptions"
              [value]="duration()"
              (valueChange)="duration.set($event ?? 260)"
              aria-label="Duration"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <div
            class="tray"
            [class.vertical]="orientation() === 'vertical'"
            rubyShape
            rubyLayer="-1"
          >
            <ruby-fuse
              [items]="boxEls()"
              [on]="boxOn()"
              [paint]="paint()"
              [orientation]="orientation()"
              [seam]="seam()"
              [maxGap]="maxGap()"
              [origin]="origin()"
              [duration]="duration()"
            />
            @for (item of boxes(); track item.id) {
              <button
                #box
                type="button"
                class="box"
                rubyInteractive
                [class.primary]="paint() === 'primary' && item.on"
                [attr.aria-pressed]="item.on"
                (click)="toggle(item.id)"
              >
                {{ item.label }}
              </button>
            }
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    TRAY_STYLES,
    `
      .pair {
        position: relative;
        display: inline-flex;
        border-radius: var(--r);
      }
      .seg {
        position: relative;
        z-index: 1;
        height: var(--h-md);
        padding: 0 16px;
        border: 0;
        border-radius: var(--r);
        background: none;
        color: var(--fg-2);
        font: 500 13px/1 var(--font);
        cursor: pointer;
        transition:
          color var(--t-hover) var(--ease-out),
          scale var(--t-move) var(--ease-out);
      }
      .seg[data-hover] {
        color: var(--fg);
      }
      .seg.ruby-interactive:is([data-hover], [data-hot], [data-press]) {
        transform: none;
      }
    `,
  ],
})
export class FusePage {
  protected readonly paintOptions = pickOptions<RubyFusePaint>([
    'control',
    'float',
    'primary',
    'tint',
  ]);
  protected readonly axisOptions = pickOptions<RubyFuseOrientation>(['horizontal', 'vertical']);
  protected readonly paint = signal<RubyFusePaint>('control');
  protected readonly orientation = signal<RubyFuseOrientation>('horizontal');
  protected readonly seam = signal(false);
  protected readonly maxGapOptions: Array<RubyPickOption<number>> = [
    { value: Infinity, label: 'Any' },
    { value: 2, label: '2 px' },
  ];
  protected readonly originOptions = pickOptions<RubyFuseOrigin>(['centre', 'start']);
  protected readonly durationOptions: Array<RubyPickOption<number>> = [260, 480, 1000].map(
    (value) => ({
      value,
      label: `${value} ms`,
    }),
  );
  protected readonly maxGap = signal(Infinity);
  protected readonly origin = signal<RubyFuseOrigin>('centre');
  protected readonly duration = signal(260);

  protected readonly boxes = signal<BoxItem[]>(BOXES);
  private readonly boxRefs = viewChildren<ElementRef<HTMLElement>>('box');
  protected readonly boxEls = computed(() => this.boxRefs().map((r) => r.nativeElement));
  protected readonly boxOn = computed(() => this.boxes().map((b) => b.on));

  protected toggle(id: number): void {
    this.boxes.update((list) => list.map((b) => (b.id === id ? { ...b, on: !b.on } : b)));
  }
}
