import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubyTransitionName } from '@reazndev/ruby-ui/effects';
import { rubyArrowLeft } from '@reazndev/ruby-ui/icons';

export const BASE = '/view-transitions';

interface Project {
  id: string;
  name: string;
  team: string;
  /** Colour token of the project's swatch. */
  tone: string;
  summary: string;
}

const PROJECTS: Project[] = [
  { id: 'shape', name: 'Shape engine', team: 'Foundations', tone: 'var(--accent)', summary: 'G2 corners and concave joins drawn as one SVG path per surface.' },
  { id: 'motion', name: 'Motion', team: 'Foundations', tone: 'var(--info)', summary: 'One global speed, shared easing curves and directional blur.' },
  { id: 'icons', name: 'Icon set', team: 'Design', tone: 'var(--success)', summary: 'Lucide and Hugeicons redrawn on one anchor count so any icon morphs.' },
  { id: 'docs', name: 'Docs', team: 'Platform', tone: 'var(--warning)', summary: 'A usage guide per component with generated API tables.' },
];

const SCREEN_STYLES = `
  :host { display: flex; flex-direction: column; gap: 14px; }
  h3 { margin: 0; font-size: 15px; font-weight: 600; }
  p { margin: 0; color: var(--fg-2); font-size: 14px; }
  .swatch { flex: none; width: 28px; height: 28px; border-radius: var(--r); }
`;

/** Projects tab: cards that morph into their detail page. */
@Component({
  selector: 'sc-vt-projects',
  imports: [RouterLink, RubyShape, RubyLayer, RubyTransitionName],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid">
      @for (p of projects; track p.id) {
        <a
          class="card"
          rubyShape
          rubyLayer="-1"
          [rubyTransitionName]="p.id"
          [routerLink]="base + '/projects/' + p.id">
          <span class="swatch" [style.background]="p.tone"></span>
          <span class="text">
            <b>{{ p.name }}</b>
            <small>{{ p.team }}</small>
          </span>
        </a>
      }
    </div>
  `,
  styles: [
    SCREEN_STYLES,
    `
      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
      .card {
        display: flex; align-items: center; gap: 12px; padding: 14px;
        border-radius: var(--r-card); color: inherit; text-decoration: none;
      }
      .text { display: flex; flex-direction: column; gap: 2px; font-size: 14px; }
      small { color: var(--fg-3); font-size: 12px; }
    `,
  ],
})
export class VtProjects {
  protected readonly projects = PROJECTS;
  protected readonly base = BASE;
}

/** A project's page. Its header shares the card's key, so the card morphs into it. */
@Component({
  selector: 'sc-vt-project',
  imports: [RouterLink, RubyShape, RubyLayer, RubyButton, RubyTransitionName],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      rubyButton
      variant="ghost"
      size="sm"
      [icon]="back"
      [routerLink]="base">All projects</a>
    @if (project(); as p) {
      <div
        class="hero"
        rubyShape
        rubyLayer="-1"
        [rubyTransitionName]="p.id">
        <span class="swatch" [style.background]="p.tone"></span>
        <div>
          <h3>{{ p.name }}</h3>
          <p>{{ p.team }}</p>
        </div>
      </div>
      <p>{{ p.summary }}</p>
    } @else {
      <p>No project with that name.</p>
    }
  `,
  styles: [
    SCREEN_STYLES,
    `
      :host > a { align-self: flex-start; }
      .hero { display: flex; align-items: center; gap: 16px; max-width: 440px; padding: 24px; border-radius: var(--r-card); }
      .hero .swatch { width: 56px; height: 56px; border-radius: var(--r-card); }
    `,
  ],
})
export class VtProject {
  private readonly id = toSignal(inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('id'))));
  protected readonly project = computed(() => PROJECTS.find((p) => p.id === this.id()));
  protected readonly base = BASE;
  protected readonly back = rubyArrowLeft;
}

/** Activity tab. */
@Component({
  selector: 'sc-vt-activity',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (row of rows; track row) {
      <p>{{ row }}</p>
    }
  `,
  styles: [SCREEN_STYLES],
})
export class VtActivity {
  protected readonly rows = [
    'Motion shipped one global speed',
    'Shape engine added concave joins',
    'Docs generated the API tables',
    'Icon set reached 600 icons',
  ];
}

/** Settings tab. */
@Component({
  selector: 'sc-vt-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h3>Settings</h3>
    <p>Move between tabs: the panel slides the way you travel. Pick Slow to watch it.</p>
  `,
  styles: [SCREEN_STYLES],
})
export class VtSettings {}
