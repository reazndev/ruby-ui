import { ChangeDetectionStrategy, Component, ElementRef, computed, signal, viewChildren } from '@angular/core';
import {
  RubyFuse,
  RubyFuseOrientation,
  RubyFusePaint,
  RubyInteractive,
  RubyLayer,
  RubyShape,
} from '@reazndev/ruby-ui';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { SC_KIT } from '../../kit/kit';

interface BoxItem {
  readonly id: number;
  readonly label: string;
  readonly on: boolean;
}

@Component({
  selector: 'sc-fuse-page',
  imports: [SC_KIT, RubyFuse, RubyShape, RubyLayer, RubyInteractive, RubySegmented, RubyToggle, RubySwitch, RubyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Fuse" lede="Adjacent selections join into one shape.">
      <sc-section title="Playground">
        <div class="controls">
          <ruby-segmented [(value)]="paint" aria-label="Paint">
            <button rubyToggle="control">Control</button>
            <button rubyToggle="float">Float</button>
            <button rubyToggle="primary">Primary</button>
            <button rubyToggle="tint">Tint</button>
          </ruby-segmented>
          <ruby-segmented [(value)]="orientation" aria-label="Axis">
            <button rubyToggle="horizontal">Row</button>
            <button rubyToggle="vertical">Column</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="seam">Seam</ruby-switch>
          <ruby-switch [(checked)]="concave">Concave inset</ruby-switch>
          <ruby-switch [(checked)]="touchOnly">Touch only</ruby-switch>
          <div class="actions">
            <button rubyButton size="sm" variant="secondary" (click)="addItem()">Add</button>
            <button rubyButton size="sm" variant="secondary" [disabled]="boxes().length <= 2" (click)="removeItem()">Remove</button>
          </div>
        </div>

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
      </sc-section>

      <sc-section title="Static pair with seam">
        <div class="pair">
          <ruby-fuse [items]="[first, second]" seam />
          <button #first type="button" class="seg" rubyInteractive>Prev</button>
          <button #second type="button" class="seg" rubyInteractive>Next</button>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 16px;
      margin-bottom: 16px;
    }
    .actions {
      display: inline-flex;
      gap: 6px;
    }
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
      transition: color var(--t-hover) var(--ease-out), scale var(--t-move) var(--ease-out);
    }
    .seg[data-hover] {
      color: var(--fg);
    }
    /* Labels sit over the fused pill, which does not move: no hover sink or press shift. */
    :is(.box, .seg).ruby-interactive:is([data-hover], [data-hot], [data-press]) {
      transform: none;
    }
  `,
})
export class FusePage {
  protected readonly maxInfinity = Infinity;
  protected readonly paint = signal<RubyFusePaint>('control');
  protected readonly orientation = signal<RubyFuseOrientation>('horizontal');
  protected readonly seam = signal(false);
  protected readonly concave = signal(false);
  protected readonly touchOnly = signal(false);

  private nextId = 6;
  protected readonly boxes = signal<BoxItem[]>([
    { id: 1, label: 'One', on: true },
    { id: 2, label: 'Two', on: true },
    { id: 3, label: 'Three', on: true },
    { id: 4, label: 'Four', on: false },
    { id: 5, label: 'Five', on: true },
  ]);

  private readonly boxRefs = viewChildren<ElementRef<HTMLElement>>('box');
  protected readonly boxEls = computed(() => this.boxRefs().map((r) => r.nativeElement));
  protected readonly boxOn = computed(() => this.boxes().map((b) => b.on));

  protected toggle(id: number): void {
    this.boxes.update((list) => list.map((b) => (b.id === id ? { ...b, on: !b.on } : b)));
  }

  protected addItem(): void {
    const id = this.nextId++;
    this.boxes.update((list) => [...list, { id, label: `#${id}`, on: true }]);
  }

  protected removeItem(): void {
    this.boxes.update((list) => (list.length > 2 ? list.slice(0, -1) : list));
  }
}
