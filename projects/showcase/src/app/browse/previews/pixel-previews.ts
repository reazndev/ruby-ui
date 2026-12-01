import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  DitherAlgorithm,
  DotIconName,
  RuAscii,
  RuDither,
  RuDotIcon,
  RuDotLoader,
  RuField,
  RuIcon,
  RuInput,
  RuKbd,
  RuListbox,
  RuSearch,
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

/** One dot grid morphing between pictures. */
@Component({
  selector: 'sc-dot-matrix-preview',
  imports: [RuDotIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-dot-icon [name]="icon()" [dot]="11" />`,
})
export class DotMatrixPreview {
  protected readonly icon = signal<DotIconName>('heart');

  constructor() {
    previewLoop((['heart', 'bolt', 'smile', 'star'] as const).map((n) => () => this.icon.set(n)));
  }
}

/** The waiting state in dots, large and small. Its own loop, held still at Instant. */
@Component({
  selector: 'sc-dot-loader-preview',
  imports: [RuDotLoader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-dot-loader [dot]="8" /><ru-dot-loader [dot]="4" />`,
  styles: ':host { display: flex; align-items: center; gap: 24px; }',
})
export class DotLoaderPreview {}

/** A query types itself; the matching command moves to the top. */
@Component({
  selector: 'sc-command-menu-preview',
  imports: [RuField, RuSearch, RuInput, RuIcon, RuKbd, RuListbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-field ruSearch>
      <ru-icon [icon]="searchIcon" />
      <input ruInput type="search" placeholder="Type a command" aria-label="Command" [value]="query()" />
      <ru-kbd keys="mod+k" />
    </ru-field>
    <ru-listbox [options]="options" [value]="[picked()]" aria-label="Commands" />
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
