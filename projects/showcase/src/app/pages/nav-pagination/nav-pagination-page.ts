import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyPagination } from '@reazndev/ruby-ui/navigation';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';

/** The page count a cursor demo falls back to, so the code leaves it out. */
const PAGES = 12;

const options = (values: number[]) => values.map((value) => ({ value, label: String(value) }));

@Component({
  selector: 'sc-nav-pagination-page',
  imports: [SC_KIT, RubyPagination, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Pagination"
      lede="The current page slides between numbers, all in one tray."
    >
      <sc-section title="First page">
        <ruby-pagination
          [pageCount]="12"
          [page]="1"
        />
      </sc-section>
      <sc-section title="Last page">
        <ng-container *rubyLazy>
          <ruby-pagination
            [pageCount]="12"
            [page]="12"
          />
        </ng-container>
      </sc-section>
      <sc-section title="Few pages">
        <ng-container *rubyLazy>
          <ruby-pagination
            [pageCount]="4"
            [page]="2"
          />
        </ng-container>
      </sc-section>
      <sc-section title="Many pages">
        <ng-container *rubyLazy>
          <ruby-pagination
            [pageCount]="100"
            [page]="42"
          />
        </ng-container>
      </sc-section>
      <sc-section title="Slots">
        <ng-container *rubyLazy>
          <ruby-pagination
            [pageCount]="20"
            [page]="10"
            [size]="5"
          />
          <ruby-pagination
            [pageCount]="20"
            [page]="10"
            [size]="9"
          />
        </ng-container>
      </sc-section>
      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <ruby-pagination
            [pageCount]="12"
            [page]="3"
            disabled
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          pageCount: pageCount(),
          size: size(),
          edges: edges(),
          disabled: disabled(),
          hasPrevious: hasPrevious(),
          hasNext: hasNext(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Mode
            <ruby-select
              [options]="modeOptions"
              [value]="mode()"
              (valueChange)="mode.set($event ?? 'total')"
              aria-label="Mode"
          /></label>
          @if (mode() === 'total') {
            <label class="ctrl"
              >Pages
              <ruby-select
                [options]="countOptions"
                [value]="pagesPick()"
                (valueChange)="pagesPick.set($event ?? 12)"
                aria-label="Pages"
            /></label>
          } @else {
            <ruby-switch [(checked)]="previousPick">Has previous</ruby-switch>
            <ruby-switch [(checked)]="nextPick">Has next</ruby-switch>
          }
          <label class="ctrl"
            >Slots
            <ruby-select
              [options]="sizeOptions"
              [value]="size()"
              (valueChange)="size.set($event ?? 7)"
              aria-label="Slots"
          /></label>
          <ruby-switch [(checked)]="edges">Edges</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-pagination
            [pageCount]="pageCount()"
            [size]="size()"
            [edges]="edges()"
            [disabled]="disabled()"
            [hasPrevious]="hasPrevious()"
            [hasNext]="hasNext()"
            [(page)]="page"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .ctrl {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--fg-2);
    }
  `,
})
export class NavPaginationPage {
  protected readonly mode = signal<'total' | 'cursor'>('total');
  protected readonly pagesPick = signal(PAGES);
  protected readonly previousPick = signal(true);
  protected readonly nextPick = signal(true);
  // A cursor API knows only its neighbours, so the count stays at its default and drops from the code.
  protected readonly pageCount = computed(() =>
    this.mode() === 'total' ? this.pagesPick() : PAGES,
  );
  protected readonly hasPrevious = computed(() =>
    this.mode() === 'cursor' ? this.previousPick() : undefined,
  );
  protected readonly hasNext = computed(() =>
    this.mode() === 'cursor' ? this.nextPick() : undefined,
  );
  protected readonly modeOptions: Array<RubyPickOption<'total' | 'cursor'>> = [
    { value: 'total', label: 'Known total' },
    { value: 'cursor', label: 'Cursor' },
  ];
  protected readonly size = signal(7);
  protected readonly edges = signal(false);
  protected readonly disabled = signal(false);
  protected readonly page = signal(3);
  protected readonly countOptions = options([4, 12, 100]);
  protected readonly sizeOptions = options([5, 7, 9]);
}
