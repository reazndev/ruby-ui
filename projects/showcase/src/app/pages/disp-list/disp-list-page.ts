import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyList, RubyListItem, type RubyListLook } from '@reazndev/ruby-ui/display';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';
import {
  type RubyIconData,
  rubyInbox,
  rubyStar,
  rubyUser,
  rubyUsers,
} from '@reazndev/ruby-ui/icons';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { DISP_IMPORTS, DISP_STYLES } from '@showcase/pages/disp-shared/disp';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

interface Row {
  title: string;
  icon: RubyIconData;
  count: number;
}

const NAV: Row[] = [
  { title: 'Inbox', icon: rubyInbox, count: 12 },
  { title: 'My issues', icon: rubyUser, count: 4 },
  { title: 'Starred', icon: rubyStar, count: 7 },
  { title: 'Team', icon: rubyUsers, count: 28 },
];

@Component({
  selector: 'sc-disp-list-page',
  imports: [DISP_IMPORTS, RubyList, RubyListItem, RubyAutoSkeleton, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="List"
      lede="Rows with lead, title, meta and trail. The nearest row is hovered."
    >
      <sc-versions>
        @for (o of looks; track o.look; let v = $index) {
          <sc-version
            [name]="o.look"
            [label]="o.label"
          >
            <ruby-list
              class="demo"
              [look]="o.look"
            >
              @for (n of nav; track n.title; let i = $index) {
                <button
                  rubyListItem
                  [selected]="selected()[v] === i"
                  (click)="select(v, i)"
                >
                  <ruby-icon
                    rubyLead
                    [icon]="n.icon"
                  />{{ n.title }}<span rubyMeta>{{ n.count }}</span>
                </button>
              }
            </ruby-list>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Loading">
        <ng-container *rubyLazy>
          <ruby-list
            class="demo"
            [rubySkeleton]="true"
          >
            @for (n of nav; track n.title) {
              <button rubyListItem>
                <ruby-icon
                  rubyLead
                  [icon]="n.icon"
                />{{ n.title }}<span rubyMeta>{{ n.count }}</span>
              </button>
            }
          </ruby-list>
        </ng-container>
      </sc-section>

      <sc-section title="Long text and one row">
        <ng-container *rubyLazy>
          <ruby-list
            class="demo"
            look="tray"
          >
            <button
              rubyListItem
              selected
            >
              <ruby-icon
                rubyLead
                [icon]="nav[0].icon"
              />Quarterly planning notes for the design systems team<span rubyMeta>128</span>
            </button>
          </ruby-list>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ look: look(), loading: loading() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="lookOptions"
              [value]="look()"
              (valueChange)="look.set($event ?? 'plain')"
              aria-label="Look"
          /></label>
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-list
            class="demo"
            [look]="look()"
            [rubySkeleton]="loading()"
          >
            <button
              rubyListItem
              [selected]="current() === 0"
              (click)="current.set(0)"
              ><ruby-icon
                rubyLead
                [icon]="nav[0].icon"
              />Inbox<span rubyMeta>12</span></button
            >
            <button
              rubyListItem
              [selected]="current() === 1"
              (click)="current.set(1)"
              ><ruby-icon
                rubyLead
                [icon]="nav[1].icon"
              />My issues<span rubyMeta>4</span></button
            >
            <button
              rubyListItem
              [selected]="current() === 2"
              (click)="current.set(2)"
              ><ruby-icon
                rubyLead
                [icon]="nav[2].icon"
              />Starred<span rubyMeta>7</span></button
            >
          </ruby-list>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [DISP_STYLES],
})
export class DispListPage {
  protected readonly looks: Array<{ look: RubyListLook; label: string }> = [
    { look: 'plain', label: 'Sunken selection · default' },
    { look: 'tray', label: 'Tray rows' },
  ];
  protected readonly nav = NAV;
  protected readonly look = signal<RubyListLook>('plain');
  protected readonly selected = signal([0, 1]);
  protected readonly loading = signal(false);
  /** The Playground's selected row; a click moves it. */
  protected readonly current = signal(0);
  protected readonly lookOptions = pickOptions<RubyListLook>(['plain', 'tray']);

  protected select(list: number, row: number): void {
    this.selected.update((all) => all.map((r, i) => (i === list ? row : r)));
  }
}
