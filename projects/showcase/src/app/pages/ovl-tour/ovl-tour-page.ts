import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuButton, RuIcon, RuIconButton, RuTour, RuTourStep, ruBell, ruPlus, ruSearch, ruSettings } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-ovl-tour-page',
  imports: [SC_KIT, RuTour, RuButton, RuIconButton, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Tour"
      lede="A spotlight cut out of the dimmed page around one element at a time, with a card beside it. Between steps the hole travels to the next target, the card glides after it and its text slides the way you are going."
    >
      <sc-section title="A small app">
        <div class="app">
          <div class="bar">
            <span class="brand">Ruby</span>
            <div class="search" id="tour-search"><ru-icon [icon]="icons.search" /><span>Search</span><kbd>⌘K</kbd></div>
            <span class="spacer"></span>
            <button ruIconButton id="tour-bell" [icon]="icons.bell" aria-label="Notifications"></button>
            <button ruIconButton id="tour-settings" [icon]="icons.settings" aria-label="Settings"></button>
          </div>
          <div class="body">
            <div class="card" id="tour-card">
              <div class="t">Q4 roadmap</div>
              <div class="m">12 issues · updated 2h ago</div>
            </div>
            <button ruButton variant="primary" id="tour-new" [icon]="icons.plus">New issue</button>
          </div>
        </div>
        <div class="controls">
          <button ruButton variant="primary" (click)="start()">Start tour</button>
          <button ruButton (click)="step.set(3); open.set(true)">Open at step 4</button>
        </div>
        <p class="note">{{ status() }}</p>
      </sc-section>
    </sc-page>

    <ru-tour [steps]="steps" [(open)]="open" [(step)]="step" (finished)="status.set('Finished the tour.')" (skipped)="status.set('Skipped at step ' + ($event + 1) + '.')" />
  `,
  styles: `
    .app { width: 100%; max-width: 640px; border-radius: 20px; background: var(--l-p1-surface, var(--page)); box-shadow: var(--l-p1); overflow: hidden; }
    .bar { display: flex; align-items: center; gap: 10px; padding: 10px 12px; box-shadow: inset 0 -1px 0 var(--row-line); }
    .brand { color: var(--fg); font: 700 14px var(--font); }
    .search { display: inline-flex; align-items: center; gap: 8px; height: 30px; padding: 0 10px; border-radius: 999px; color: var(--fg-3); font-size: 13px; background: var(--l-n1-bg); box-shadow: var(--l-n1); }
    .search kbd { font: 600 11px var(--font); color: var(--fg-3); }
    .spacer { flex: 1; }
    .body { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; padding: 20px; }
    .card { padding: 14px 16px; border-radius: 16px; background: var(--l-n2-bg); box-shadow: var(--l-n2); }
    .t { color: var(--fg); font-weight: 600; font-size: 14px; }
    .m { color: var(--fg-3); font-size: 12.5px; margin-top: 2px; }
    .controls { display: flex; gap: 8px; margin-top: 14px; }
    .note { margin: 8px 0 0; color: var(--fg-3); font-size: 12.5px; min-height: 1.2em; }
  `,
})
export class OvlTourPage {
  protected readonly open = signal(false);
  protected readonly step = signal(0);
  protected readonly status = signal('');
  protected readonly icons = { search: ruSearch, bell: ruBell, settings: ruSettings, plus: ruPlus };
  protected readonly steps: RuTourStep[] = [
    { title: 'Welcome to Ruby', body: 'A thirty-second look around. Use the arrow keys or the buttons; Escape ends it.' },
    { target: '#tour-search', title: 'Search everything', body: 'Issues, people and commands. Press ⌘K from anywhere.', placement: 'bottom-start', radius: 999 },
    { target: '#tour-bell', title: 'Notifications', body: 'Mentions and reviews land here.', placement: 'bottom-end', radius: 999, padding: 4 },
    { target: '#tour-card', title: 'Your projects', body: 'Open a project to see its issues and progress.', placement: 'right' },
    { target: '#tour-new', title: 'Create an issue', body: 'Start here. The highlighted button still works.', placement: 'top-end', radius: 999 },
  ];

  protected start(): void {
    this.status.set('');
    this.step.set(0);
    this.open.set(true);
  }
}
