import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { type RubyColumn, RubyTableImports } from '@reazndev/ruby-ui/data';
import {
  RubyAvatar,
  RubyAvatarGroup,
  RubyBadge,
  RubyDescriptionList,
  RubyMeter,
  RubyProgress,
} from '@reazndev/ruby-ui/display';
import { RubyTransitionName } from '@reazndev/ruby-ui/effects';
import { RubyStatusDot } from '@reazndev/ruby-ui/feedback';
import {
  RubyFieldImports,
  RubyFormFieldImports,
  RubySearchImports,
} from '@reazndev/ruby-ui/fields';
import { rubyArrowLeft, rubyCreditCard, rubyPlus, rubyUserPlus } from '@reazndev/ruby-ui/icons';
import { map } from 'rxjs';

import { ACTIVITY, type Invoice, INVOICES, type Member, MEMBERS, PROJECTS } from './data';

/** Shared look of the demo pages, the way a real app page reads: a header over sections. */
const SCREEN_STYLES = `
  :host { display: flex; flex-direction: column; gap: 24px; }
  h3 { margin: 0; font-size: 15px; font-weight: 600; }
  p { margin: 0; color: var(--fg-2); font-size: 14px; }
  small { color: var(--fg-3); font-size: 13px; }
  .swatch { flex: none; width: 28px; height: 28px; border-radius: var(--r); }
  .cols, .fields {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  @container (min-width: 481px) {
    .cols, .fields { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  .section { display: flex; flex-direction: column; gap: 12px; }
  .card { display: flex; flex-direction: column; gap: 14px; padding: 18px; border-radius: var(--r-card); }
`;

/** A page header: title and description, with the page's one primary action at the end. */
@Component({
  selector: 'sc-vt-head',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="text">
      <h2>{{ title() }}</h2>
      <p>{{ text() }}</p>
    </div>
    <ng-content />
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
    }
    .text {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }
    h2 {
      margin: 0;
      font-size: 22px;
      font-weight: 600;
    }
    p {
      margin: 0;
      color: var(--fg-2);
      font-size: 14px;
    }
  `,
})
class VtHead {
  readonly title = input.required<string>();
  readonly text = input.required<string>();
}

/** Projects tab: searchable project cards that morph into their detail page. */
@Component({
  selector: 'sc-vt-projects',
  imports: [
    VtHead,
    RouterLink,
    RubyShape,
    RubyLayer,
    RubyTransitionName,
    RubyButton,
    RubyBadge,
    RubyProgress,
    RubyAvatarGroup,
    RubySearchImports,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-vt-head
      title="Projects"
      text="Four projects across three teams. Open one to see it grow into its page."
    >
      <button
        rubyButton
        variant="primary"
        size="sm"
        [icon]="plus"
        >New project</button
      >
    </sc-vt-head>
    <ruby-field
      rubySearch
      class="search"
    >
      <input
        rubyInput
        type="search"
        placeholder="Search projects"
        aria-label="Search projects"
      />
      <button rubySearchClear></button>
    </ruby-field>
    <div class="grid">
      @for (p of projects; track p.id) {
        <a
          class="card"
          rubyShape
          rubyLayer="-1"
          [rubyTransitionName]="p.id"
          scroll="manual"
          [routerLink]="['projects', p.id]"
        >
          <span class="top">
            <span
              class="swatch"
              [style.background]="p.tone"
            ></span>
            <span class="name">
              <b>{{ p.name }}</b>
              <small>{{ p.team }}</small>
            </span>
            <ruby-badge [tone]="p.status.tone">{{ p.status.label }}</ruby-badge>
          </span>
          <p>{{ p.summary }}</p>
          <span class="foot">
            <ruby-progress
              [value]="p.progress"
              [attr.aria-label]="p.name + ' progress'"
            />
            <ruby-avatar-group
              [people]="p.people"
              [total]="p.people.length"
              [size]="24"
              [attr.aria-label]="p.name + ' team'"
            />
          </span>
        </a>
      }
    </div>
  `,
  styles: [
    SCREEN_STYLES,
    `
      .search {
        max-width: 320px;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
        gap: 12px;
      }
      a.card {
        color: inherit;
        text-decoration: none;
      }
      .top {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .name {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
        font-size: 14px;
      }
      .foot {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      .foot ruby-progress {
        flex: 1;
      }
    `,
  ],
})
export class VtProjects {
  protected readonly projects = PROJECTS;
  protected readonly plus = rubyPlus;
}

/** A project's page. Its header shares the card's key, so the card morphs into it. */
@Component({
  selector: 'sc-vt-project',
  imports: [
    RouterLink,
    RubyShape,
    RubyLayer,
    RubyButton,
    RubyTransitionName,
    RubyBadge,
    RubyProgress,
    RubyDescriptionList,
    RubyAvatar,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      rubyButton
      variant="ghost"
      size="sm"
      [icon]="back"
      scroll="manual"
      [routerLink]="[{ outlets: { primary: [] } }]"
      [relativeTo]="page"
      >All projects</a
    >
    @if (project(); as p) {
      <div
        class="hero card"
        rubyShape
        rubyLayer="-1"
        [rubyTransitionName]="p.id"
      >
        <span
          class="swatch"
          [style.background]="p.tone"
        ></span>
        <div class="title">
          <h2>{{ p.name }}</h2>
          <p>{{ p.team }} · {{ p.summary }}</p>
        </div>
        <ruby-badge [tone]="p.status.tone">{{ p.status.label }}</ruby-badge>
      </div>
      <div class="cols">
        <section class="section">
          <h3>Details</h3>
          <ruby-description-list>
            <div
              ><dt>Lead</dt><dd>{{ p.lead }}</dd></div
            >
            <div
              ><dt>Due</dt><dd>{{ p.due }}</dd></div
            >
            <div
              ><dt>Progress</dt><dd>{{ p.progress }}%</dd></div
            >
          </ruby-description-list>
          <ruby-progress
            [value]="p.progress"
            [attr.aria-label]="p.name + ' progress'"
          />
        </section>
        <section class="section">
          <h3>People</h3>
          @for (person of p.people; track person.name) {
            <div class="person">
              <ruby-avatar
                [name]="person.name"
                [status]="person.status ?? null"
                [size]="32"
              />
              <span>{{ person.name }}</span>
            </div>
          }
        </section>
      </div>
    } @else {
      <p>No project with that name.</p>
    }
  `,
  styles: [
    SCREEN_STYLES,
    `
      :host > a {
        align-self: flex-start;
      }
      .hero {
        flex-direction: row;
        align-items: center;
        gap: 18px;
        padding: 24px;
      }
      .hero .swatch {
        width: 56px;
        height: 56px;
        border-radius: var(--r-card);
      }
      .title {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }
      h2 {
        margin: 0;
        font-size: 22px;
        font-weight: 600;
      }
      .cols {
        gap: var(--space-7);
      }
      @container (min-width: 481px) {
        .cols {
          grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
        }
      }
      @container (max-width: 480px) {
        .hero {
          flex-wrap: wrap;
          justify-content: space-between;
          gap: var(--space-4);
          padding: var(--space-5);
        }
        .title {
          order: 1;
          flex-basis: 100%;
        }
      }
      .person {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 14px;
      }
    `,
  ],
})
export class VtProject {
  private readonly id = toSignal(inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('id'))));
  protected readonly project = computed(() => PROJECTS.find((p) => p.id === this.id()));
  /** The demo page's route, so going back keeps the other demos' outlets. */
  protected readonly page = inject(ActivatedRoute).parent;
  protected readonly back = rubyArrowLeft;
}

/** Activity tab: a feed grouped by day. */
@Component({
  selector: 'sc-vt-activity',
  imports: [VtHead, RubyAvatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-vt-head
      title="Activity"
      text="What changed across your projects."
    />
    @for (group of activity; track group.day) {
      <section class="section">
        <h3>{{ group.day }}</h3>
        @for (item of group.items; track item.action) {
          <div class="item">
            <ruby-avatar
              [name]="item.who.name"
              [status]="item.who.status ?? null"
              [size]="32"
            />
            <span class="what"
              ><b>{{ item.who.name }}</b> {{ item.action }}</span
            >
            <small>{{ item.time }}</small>
          </div>
        }
      </section>
    }
  `,
  styles: [
    SCREEN_STYLES,
    `
      .item {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 14px;
      }
      .what {
        flex: 1;
        min-width: 0;
      }
    `,
  ],
})
export class VtActivity {
  protected readonly activity = ACTIVITY;
}

/** Settings tab: a form with fields and switches. */
@Component({
  selector: 'sc-vt-settings',
  imports: [
    VtHead,
    RubyShape,
    RubyLayer,
    RubyButton,
    RubyFormFieldImports,
    RubyFieldImports,
    RubySwitch,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-vt-head
      title="Settings"
      text="Workspace name, address and notifications."
    >
      <button
        rubyButton
        variant="primary"
        size="sm"
        >Save changes</button
      >
    </sc-vt-head>
    <section
      class="card"
      rubyShape
      rubyLayer="-1"
    >
      <h3>Workspace</h3>
      <div class="fields">
        <ruby-form-field>
          <label rubyLabel>Name</label>
          <ruby-field
            ><input
              rubyInput
              value="Ruby Labs"
          /></ruby-field>
        </ruby-form-field>
        <ruby-form-field>
          <label rubyLabel>Address</label>
          <ruby-field
            ><input
              rubyInput
              value="ruby.design/labs"
          /></ruby-field>
        </ruby-form-field>
      </div>
    </section>
    <section
      class="card"
      rubyShape
      rubyLayer="-1"
    >
      <h3>Notifications</h3>
      <ruby-switch [checked]="true">Weekly digest</ruby-switch>
      <ruby-switch [checked]="true">Mentions</ruby-switch>
      <ruby-switch>Every comment</ruby-switch>
    </section>
  `,
  styles: [
    SCREEN_STYLES,
    `
      .fields {
        gap: var(--space-5);
      }
    `,
  ],
})
export class VtSettings {}

/** Overview: stats and the projects that move this week. */
@Component({
  selector: 'sc-vt-overview',
  imports: [VtHead, RubyShape, RubyLayer, RubyStatusDot, RubyProgress],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-vt-head
      title="Overview"
      text="How the workspace is doing this week."
    />
    <div class="stats">
      @for (stat of stats; track stat.label) {
        <div
          class="card stat"
          rubyShape
          rubyLayer="-1"
        >
          <small>{{ stat.label }}</small>
          <b>{{ stat.value }}</b>
          <small>{{ stat.note }}</small>
        </div>
      }
    </div>
    <section class="section">
      <h3>Active projects</h3>
      @for (p of projects; track p.id) {
        <div class="row">
          <span
            class="swatch"
            [style.background]="p.tone"
          ></span>
          <span class="name"
            ><b>{{ p.name }}</b
            ><small>{{ p.lead }}</small></span
          >
          <span class="state"
            ><ruby-status-dot [status]="p.status.tone" />{{ p.status.label }}</span
          >
          <ruby-progress
            [value]="p.progress"
            [attr.aria-label]="p.name + ' progress'"
          />
        </div>
      }
    </section>
  `,
  styles: [
    SCREEN_STYLES,
    `
      .stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 140px), 1fr));
        gap: 12px;
      }
      .stat {
        gap: 4px;
      }
      .stat b {
        font-size: 28px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
      .row {
        display: grid;
        grid-template-columns: auto 1fr 120px 160px;
        align-items: center;
        gap: 14px;
        font-size: 14px;
      }
      @container (max-width: 480px) {
        .row {
          grid-template-columns: auto 1fr auto;
          gap: var(--space-3);
        }
        .row ruby-progress {
          grid-column: 2 / -1;
        }
      }
      .name {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }
      .state {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--fg-2);
      }
    `,
  ],
})
export class VtOverview {
  protected readonly projects = PROJECTS;
  protected readonly stats = [
    { label: 'Releases', value: '12', note: '1 this week' },
    { label: 'Open reviews', value: '6', note: '2 waiting on you' },
    { label: 'Components', value: '173', note: '+4 this month' },
  ];
}

/** Members: a table of people with their role and status. */
@Component({
  selector: 'sc-vt-members',
  imports: [VtHead, RubyButton, RubyTableImports, RubyAvatar, RubyStatusDot],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-vt-head
      title="Members"
      text="Who can see and change this workspace."
    >
      <button
        rubyButton
        variant="primary"
        size="sm"
        [icon]="invite"
        >Invite</button
      >
    </sc-vt-head>
    <ruby-table
      [data]="members"
      [columns]="columns"
    >
      <ng-template
        rubyCell="name"
        let-row
      >
        <span class="who">
          <ruby-avatar
            [name]="row.name"
            [size]="28"
          />
          <span class="id"
            ><b>{{ row.name }}</b
            ><small>{{ row.email }}</small></span
          >
        </span>
      </ng-template>
      <ng-template
        rubyCell="status"
        let-row
      >
        <span class="state"
          ><ruby-status-dot [status]="row.status.tone" />{{ row.status.label }}</span
        >
      </ng-template>
    </ruby-table>
  `,
  styles: [
    SCREEN_STYLES,
    `
      .who {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .id {
        display: flex;
        flex-direction: column;
      }
      .state {
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }
    `,
  ],
})
export class VtMembers {
  protected readonly members = MEMBERS;
  protected readonly invite = rubyUserPlus;
  protected readonly columns: Array<RubyColumn<Member>> = [
    { key: 'name', label: 'Name' },
    { key: 'role', label: 'Role' },
    { key: 'status', label: 'Status' },
    { key: 'active', label: 'Last active' },
  ];
}

/** Billing: the plan, usage against its limits, and past invoices. */
@Component({
  selector: 'sc-vt-billing',
  imports: [
    VtHead,
    RubyShape,
    RubyLayer,
    RubyButton,
    RubyDescriptionList,
    RubyMeter,
    RubyTableImports,
    RubyStatusDot,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './billing.html',
  styles: [
    SCREEN_STYLES,
    `
      .cols {
        gap: var(--space-4);
      }
      .state {
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }
      .use {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .use-head {
        display: flex;
        justify-content: space-between;
        font-size: 14px;
      }
    `,
  ],
})
export class VtBilling {
  protected readonly usage = [
    { label: 'Seats', value: 5, max: 10, unit: '' },
    { label: 'Storage', value: 38, max: 50, unit: 'GB' },
    { label: 'Builds', value: 640, max: 1000, unit: 'min' },
  ];
  protected readonly invoices = INVOICES;
  protected readonly card = rubyCreditCard;
  protected readonly columns: Array<RubyColumn<Invoice>> = [
    { key: 'id', label: 'Invoice' },
    { key: 'date', label: 'Date' },
    { key: 'amount', label: 'Amount', numeric: true, value: (r) => `$${r.amount}` },
    { key: 'status', label: 'Status' },
  ];
}

/**
 * The morph demo: the same projects as a list or a grid. Every card and the header carry a key, so
 * moving between the two layouts sends each card to its new place and the header stays still.
 */
@Component({
  selector: 'sc-vt-layout',
  imports: [
    VtHead,
    RubyShape,
    RubyLayer,
    RubyTransitionName,
    RubyBadge,
    RubyProgress,
    RubyAvatarGroup,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './layout.html',
  styles: [
    SCREEN_STYLES,
    `
      .items {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      @container (min-width: 600px) {
        .items.grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .items:not(.grid) .card {
          flex-direction: row;
          align-items: center;
          gap: 24px;
          padding: 12px 16px;
        }
        .items:not(.grid) .top {
          flex: 1;
        }
        .items:not(.grid) .foot {
          width: 280px;
        }
      }
      .items.grid {
        display: grid;
        gap: 12px;
      }
      .top {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }
      .name {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
        font-size: 14px;
      }
      .foot {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      .foot ruby-progress {
        flex: 1;
      }
      /* A fixed slot, so every row's progress bar has the same length. */
      .foot ruby-avatar-group {
        display: flex;
        flex: none;
        justify-content: flex-end;
        width: 96px;
      }
    `,
  ],
})
export class VtLayout {
  protected readonly projects = PROJECTS;
  /** The `layout` outlet's `grid` route sets it; its empty route shows the list. */
  protected readonly grid = toSignal(
    inject(ActivatedRoute).data.pipe(map((d) => d['grid'] === true)),
    { initialValue: false },
  );
}
