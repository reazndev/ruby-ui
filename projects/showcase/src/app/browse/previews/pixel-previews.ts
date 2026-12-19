import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubyField, RubyInput, RubyKbd, RubySearch } from '@reazndev/ruby-ui/fields';
import { RubyGradient } from '@reazndev/ruby-ui/gradient';
import {
  rubyFileText,
  RubyIcon,
  rubySearch,
  rubySettings,
  rubyUserPlus,
  rubyZap,
} from '@reazndev/ruby-ui/icons';
import { rankOptions, RubyListbox } from '@reazndev/ruby-ui/pickers';
import { type DitherAlgorithm, RubyAscii, RubyDither } from '@reazndev/ruby-ui/pixel';
import { previewLoop, typing } from '@showcase/browse/preview';

const MEDIA =
  ':host { position: absolute; inset: 0; } figure { position: absolute; inset: 0; margin: 0; } img { width: 100%; height: 100%; object-fit: cover; display: block; }';

/** The same photo through three dithering algorithms. */
@Component({
  selector: 'sc-dither-preview',
  imports: [RubyDither],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<figure [rubyDither]="algorithm()"
    ><img
      src="media/lake-after.jpg"
      alt=""
      width="960"
      height="640"
  /></figure>`,
  styles: MEDIA,
})
export class DitherPreview {
  protected readonly algorithm = signal<DitherAlgorithm>('bayer4');

  constructor() {
    previewLoop(
      (['bayer4', 'atkinson', 'blue-noise'] as const).map((a) => () => this.algorithm.set(a)),
    );
  }
}

/** A photo in characters, the cells shrinking and the ink switching to the photo's colours. */
@Component({
  selector: 'sc-ascii-preview',
  imports: [RubyAscii],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<figure
    rubyAscii
    [cell]="look().cell"
    [color]="look().color"
    ><img
      src="media/hills-after.jpg"
      alt=""
      width="960"
      height="640"
  /></figure>`,
  styles: MEDIA + ' figure { font-family: var(--font-ascii); }',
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
  imports: [RubyField, RubySearch, RubyInput, RubyIcon, RubyKbd, RubyListbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-field rubySearch>
      <ruby-icon [icon]="searchIcon" />
      <input
        #search
        rubyInput
        type="search"
        placeholder="Type a command"
        aria-label="Command"
        [value]="query()"
        (input)="query.set(search.value)"
      />
      <ruby-kbd keys="mod+k" />
    </ruby-field>
    <ruby-listbox
      [options]="matches()"
      [value]="[picked()]"
      aria-label="Commands"
    />
  `,
  styles: ':host { display: grid; gap: 8px; width: min(100%, 280px); font-size: 13px; }',
})
export class CommandMenuPreview {
  protected readonly searchIcon = rubySearch;
  protected readonly options = [
    { value: 'deploy', label: 'Deploy project', icon: rubyZap },
    { value: 'invite', label: 'Invite people', icon: rubyUserPlus },
    { value: 'docs', label: 'Open docs', icon: rubyFileText },
    { value: 'settings', label: 'Settings', icon: rubySettings },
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
  imports: [RubyGradient],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<canvas
    rubyGradient
    [resolution]="0.5"
  ></canvas>`,
  styles:
    ':host { position: absolute; inset: 0; } canvas { display: block; width: 100%; height: 100%; }',
})
export class GradientPreview {}
