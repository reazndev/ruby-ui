import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  DitherAlgorithm,
  RuAscii,
  RuDither,
  RuField,
  RuGradient,
  RuIcon,
  RuInput,
  RuKbd,
  RuListbox,
  RuSearch,
  rankOptions,
  ruFileText,
  ruZap,
  ruSearch,
  ruSettings,
  ruUserPlus,
} from '@reazndev/ruby-ui';
import { previewLoop, typing } from '../preview';

const MEDIA = ':host { position: absolute; inset: 0; } figure { position: absolute; inset: 0; margin: 0; } img { width: 100%; height: 100%; object-fit: cover; display: block; }';

/** The same photo through three dithering algorithms. */
@Component({
  selector: 'sc-dither-preview',
  imports: [RuDither],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<figure [ruDither]="algorithm()"><img src="demo/pixel-orbs.jpg" alt="" width="960" height="640" /></figure>`,
  styles: MEDIA,
})
export class DitherPreview {
  protected readonly algorithm = signal<DitherAlgorithm>('bayer4');

  constructor() {
    previewLoop((['bayer4', 'atkinson', 'blue-noise'] as const).map((a) => () => this.algorithm.set(a)));
  }
}

/** A photo in characters, the cells shrinking and the ink switching to the photo's colours. */
@Component({
  selector: 'sc-ascii-preview',
  imports: [RuAscii],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<figure ruAscii [cell]="look().cell" [color]="look().color"><img src="demo/pixel-dunes.jpg" alt="" width="960" height="640" /></figure>`,
  styles: MEDIA + ' figure { font-family: var(--font-mono, ui-monospace, monospace); }',
})
export class AsciiPreview {
  private readonly looks = [
    { cell: 12, color: '--fg' },
    { cell: 9, color: '--fg' },
    { cell: 9, color: 'sampled' },
  ];
  protected readonly look = signal(this.looks[0]);

  constructor() {
    previewLoop(this.looks.map((l) => () => this.look.set(l)));
  }
}

/** A query types itself; the matching command moves to the top. */
@Component({
  selector: 'sc-command-menu-preview',
  imports: [RuField, RuSearch, RuInput, RuIcon, RuKbd, RuListbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-field ruSearch>
      <ru-icon [icon]="searchIcon" />
      <input #search ruInput type="search" placeholder="Type a command" aria-label="Command" [value]="query()" (input)="query.set(search.value)" />
      <ru-kbd keys="mod+k" />
    </ru-field>
    <ru-listbox [options]="matches()" [value]="[picked()]" aria-label="Commands" />
  `,
  styles: ':host { display: grid; gap: 8px; width: min(100%, 280px); font-size: 13px; }',
})
export class CommandMenuPreview {
  protected readonly searchIcon = ruSearch;
  protected readonly options = [
    { value: 'deploy', label: 'Deploy project', icon: ruZap },
    { value: 'invite', label: 'Invite people', icon: ruUserPlus },
    { value: 'docs', label: 'Open docs', icon: ruFileText },
    { value: 'settings', label: 'Settings', icon: ruSettings },
  ];
  protected readonly query = signal('');
  protected readonly matches = computed(() => rankOptions(this.options, this.query()));
  protected readonly picked = signal('deploy');

  constructor() {
    previewLoop([
      () => {
        this.query.set('');
        this.picked.set('deploy');
      },
      ...typing('inv', (v) => this.query.set(v), 140),
      () => this.picked.set('invite'),
      ...typing('doc', (v) => this.query.set(v), 140),
      () => this.picked.set('docs'),
    ]);
  }
}

@Component({
  selector: 'sc-gradient-preview',
  imports: [RuGradient],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<canvas ruGradient [resolution]="0.5"></canvas>`,
  styles: ':host { position: absolute; inset: 0; } canvas { display: block; width: 100%; height: 100%; }',
})
export class GradientPreview {}
