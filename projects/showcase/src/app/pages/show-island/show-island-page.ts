import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import {
  RuAvatar,
  RuDotRing,
  RuIcon,
  RuIconButton,
  RuIsland,
  RuIslandSide,
  RuIslandState,
  RuIslandVariant,
  RuLayer,
  RuSegmented,
  RuShape,
  RuToggle,
  RuWaveform,
  ruMic,
  ruPause,
  ruPhone,
  ruSkipBack,
  ruSkipForward,
  ruUpload,
  ruX,
} from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

const STATES = [
  { id: 'idle', label: 'Idle' },
  { id: 'live', label: 'Live' },
  { id: 'incoming', label: 'Call' },
  { id: 'progress', label: 'Upload' },
  { id: 'expanded', label: 'Open' },
] as const;

/** One island with every state's content, on a phone-like screen. */
@Component({
  selector: 'sc-island-demo',
  imports: [RuIsland, RuIslandState, RuIslandSide, RuWaveform, RuAvatar, RuIconButton, RuIcon, RuDotRing, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="screen" ruShape ruLayer="1" [attr.data-variant]="variant()">
      <ru-island [state]="state()" [variant]="variant()">
        <ng-template ruIslandState="live">
          <span class="row live">
            <ru-icon class="ok" [icon]="ruPhone" />
            <span class="time">{{ time() }}</span>
            <ru-waveform class="ok" [bars]="5" />
          </span>
        </ng-template>
        <ng-template ruIslandSide="live">
          <ru-icon class="rec" [icon]="ruMic" />
        </ng-template>

        <ng-template ruIslandState="incoming">
          <span class="row call">
            <ru-avatar name="Ada Lovelace" [size]="34" />
            <span class="who"><b>Ada Lovelace</b><small>Mobile</small></span>
            <button ruIconButton round variant="secondary" [icon]="ruX" aria-label="Decline"></button>
            <button ruIconButton round variant="primary" [icon]="ruPhone" aria-label="Accept"></button>
          </span>
        </ng-template>

        <ng-template ruIslandState="progress">
          <span class="row upload">
            <ru-dot-ring label="Upload" [value]="upload()" [max]="100" [size]="9" [dot]="3" text="" />
            <span>Uploading</span>
            <span class="time">{{ upload() }}%</span>
          </span>
        </ng-template>
        <ng-template ruIslandSide="progress">
          <ru-icon [icon]="ruUpload" />
        </ng-template>

        <ng-template ruIslandState="expanded">
          <span class="card">
            <span class="track">
              <img src="sig/cover-3.jpg" alt="" />
              <span class="who"><b>Night drive</b><small>Ruby FM</small></span>
              <ru-waveform class="ok" [bars]="4" />
            </span>
            <span class="bar"><span [style.width.%]="38"></span></span>
            <span class="controls">
              <button ruIconButton round [icon]="ruSkipBack" aria-label="Previous"></button>
              <button ruIconButton round variant="secondary" [icon]="ruPause" aria-label="Pause"></button>
              <button ruIconButton round [icon]="ruSkipForward" aria-label="Next"></button>
            </span>
          </span>
        </ng-template>
      </ru-island>
      <span class="lines" aria-hidden="true"><i></i><i></i><i></i></span>
    </div>
  `,
  styles: `
    :host { display: block; width: min(100%, 380px); }
    .screen {
      display: flex;
      flex-direction: column;
      gap: 22px;
      height: 270px;
      padding: 12px 16px 0;
      box-sizing: border-box;
      border-radius: 30px;
      overflow: clip;
    }
    .screen[data-variant='hang'] { padding-top: 0; }
    .lines { display: grid; gap: 10px; padding: 0 6px; }
    .lines i { height: 10px; border-radius: 5px; background: var(--hover-fill); }
    .lines i:nth-child(2) { width: 72%; }
    .lines i:nth-child(3) { width: 48%; }

    .row { display: flex; align-items: center; gap: 10px; padding: 0 4px; }
    .time { font-variant-numeric: tabular-nums; }
    .ok { color: var(--success); }
    .rec { color: var(--ruby-bright, var(--accent)); font-size: 16px; }
    .live { gap: 12px; padding: 0 6px; }
    .live ru-icon { font-size: 15px; }
    .who { display: grid; gap: 1px; line-height: 1.2; }
    .who small { font-size: 12px; opacity: 0.6; }
    .call { gap: 10px; padding: 0 2px; }
    .call .who { margin-right: 8px; }
    .upload { --dot-well-top: rgb(255 255 255 / 0.12); --dot-well-bot: rgb(255 255 255 / 0.12); --dot-well-ring: transparent; --dot-well-inset: transparent; }
    .upload .time { opacity: 0.6; }
    .card { display: grid; gap: 12px; width: min(300px, calc(100vw - 92px)); padding: 6px 6px 2px; white-space: normal; }
    .track { display: flex; align-items: center; gap: 12px; }
    .track img { width: 44px; height: 44px; border-radius: 12px; object-fit: cover; }
    .track .who { flex: 1; }
    .bar { height: 4px; border-radius: 2px; background: rgb(255 255 255 / 0.16); overflow: hidden; }
    .bar span { display: block; height: 100%; border-radius: inherit; background: currentColor; }
    .controls { display: flex; justify-content: center; gap: 18px; }
    .controls [variant='ghost'], .controls button:not([variant]) { color: inherit; }
  `,
})
class IslandDemo {
  readonly variant = input.required<RuIslandVariant>();
  readonly state = input.required<string>();
  readonly time = input.required<string>();
  readonly upload = input.required<number>();

  protected readonly ruPhone = ruPhone;
  protected readonly ruMic = ruMic;
  protected readonly ruX = ruX;
  protected readonly ruUpload = ruUpload;
  protected readonly ruPause = ruPause;
  protected readonly ruSkipBack = ruSkipBack;
  protected readonly ruSkipForward = ruSkipForward;
}

@Component({
  selector: 'sc-show-island-page',
  imports: [SC_KIT, IslandDemo, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Dynamic island" lede="One pill at the top that morphs to show what is happening.">
      <ru-segmented [(value)]="state" aria-label="Island state">
        @for (s of states; track s.id) {
          <button [ruToggle]="s.id">{{ s.label }}</button>
        }
      </ru-segmented>
      <sc-versions>
        <sc-version name="A" label="Ink pill">
          <sc-island-demo variant="ink" [state]="current()" [time]="time()" [upload]="upload()" />
        </sc-version>
        <sc-version name="B" label="Hanging notch">
          <sc-island-demo variant="hang" [state]="current()" [time]="time()" [upload]="upload()" />
        </sc-version>
        <sc-version name="C" label="Split bubble">
          <sc-island-demo variant="split" [state]="current()" [time]="time()" [upload]="upload()" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    ru-segmented { align-self: flex-start; max-width: 100%; }
    sc-versions { --stage-pad: 16px; }
  `,
})
export class ShowIslandPage {
  protected readonly states = STATES;
  protected readonly state = signal<string | null>('live');
  protected readonly current = computed(() => this.state() ?? 'idle');
  private readonly seconds = signal(724);
  protected readonly time = computed(() => {
    const s = this.seconds();
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });
  protected readonly upload = signal(36);

  constructor() {
    const timer = setInterval(() => {
      this.seconds.update((s) => s + 1);
      if (this.current() === 'progress') this.upload.update((p) => (p >= 100 ? 0 : p + 4));
    }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
