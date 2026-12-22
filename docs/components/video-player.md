---
name: Video player
group: Media
classes: [RubyVideo]
selectors: [ruby-video]
showcase: /video-player
summary: A video with a poster and minimal controls on a floating pill; use it for product tours, demos and short loops on a page
layer: +1 (the controls pill)
related: [image, lightbox, dither, aspect-frame, slider]
---

# Video player

A `<video>` with a poster, a [+1](../terms.md#layers) control pill (play, scrubber, time, sound, full screen) that fades while the video plays and the pointer rests.

## Use it when / not when

- Use it for a clip the user watches on the page: a product tour, a feature demo, a looping animation with controls.
- A full-screen photo: [lightbox](lightbox.md) opens images only.
- A photo or illustration: [image](image.md).
- A silent decorative loop with no controls: a plain `<video autoplay muted loop>` is simpler. Use `[controls]="false"` when the app drives playback through `[(playing)]`.
- Pixel or ASCII renderings of a video: [dither](dither.md).

## Quick start

```ts
import { RubyVideo } from '@reazndev/ruby-ui/video';
// imports: [RubyVideo]
```

```html
<ruby-video src="clip.webm" poster="clip.jpg" label="Product tour" ratio="16/10" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-video` | `referrerPolicy: ReferrerPolicy = –`<br>`crossOrigin: 'anonymous' \| 'use-credentials' = –`<br>`src: string = required`<br>`poster: string = ''`<br>`label: string = required`<br>`ratio: string \| number = '16/9'`<br>`loop: boolean = true`<br>`[(playing)]: boolean = false`<br>`[(muted)]: boolean = true`<br>`controls: boolean = true`<br>`idleDelay: number = 1800`<br>`(errored): Event`<br>`(finished): void` |
<!-- api:end -->

## Options

Set `crossOrigin` for CORS requests. Ruby forwards `referrerPolicy` as a video attribute, which browsers may ignore. For live streams, the player hides the total until the browser reports a finite duration.

| Input | Default | Use it for |
|---|---|---|
| `src` | required | The video file. One source only. |
| `poster` | `''` | The still shown before the first play. |
| `label` | required | The accessible name of the video. Say what it shows. |
| `ratio` | `'16/9'` | The frame's aspect ratio. Match it to the file. |
| `loop` | `true` | Repeats. Use `[loop]="false"` for a tour or explainer that should stop on its last frame. |
| `[(playing)]` | `false` | Plays or pauses from code, and reads what the user did. A play the browser blocks sets it back to `false`. |
| `[(muted)]` | `true` | Turns the sound on or off from code. The sound button writes it back. |
| `controls` | `true` | `false` removes the control pill, and a click on the picture no longer plays or pauses. |
| `idleDelay` | `1800` | Milliseconds of rest before the controls of a playing video fade. |

| Output | Emits when |
|---|---|
| `errored` | The file fails to load or play. `playing` turns `false`. |
| `finished` | The clip reaches its end. Never fires while `loop` is on. |

The clip starts paused and muted. The sound button turns the sound on. You can also read `playing()` and `muted()` on the component.

### Captions

Put `<track>` elements inside `ruby-video`. They become tracks of the inner `<video>`, and the browser draws the cues.

```html
<ruby-video src="talk.mp4" poster="talk.jpg" label="Keynote">
  <track kind="captions" src="talk.en.vtt" srclang="en" label="English" default />
</ruby-video>
```

The pill has no captions button. Mark the track that should show with `default`.

Set an app-wide default with `provideRuby({ defaults: { video: { loop: false } } })`, or with `provideRubyDefaults` for one part of the app. An input on the element wins. See [component defaults](../configuration.md#component-defaults).

## Patterns

```html
<!-- Product tour: plays once and stops on the last frame -->
<ruby-video src="tour.webm" poster="tour.jpg" label="Product tour" [loop]="false" />

<!-- Starts by itself: browsers allow it only while muted -->
<ruby-video src="hero.mp4" label="Product loop" [playing]="true" [controls]="false" />

<!-- External play button -->
<button rubyButton (click)="playing.set(!playing())">Play</button>
<ruby-video src="demo.mp4" label="Demo" [(playing)]="playing" (finished)="next()" />

<!-- Demo inside a card -->
<div class="card">
  <ruby-video src="dashboard.webm" poster="dashboard.jpg" label="Dashboard demo" ratio="4/3" />
</div>
```

## Design advice

- Use a poster from a clear frame of the clip. Users see it before they press play.
- Match `ratio` to the file. The video fills the frame and is not letterboxed, so a mismatch crops it.
- The frame clips the video to its corners (`--r-card`). Put it straight on the page or in a card; do not add a second pill over it.
- The controls are the component's own +1 pill. Do not restyle them per page.

## Accessibility and motion

- `label` becomes the video's accessible name. Required, so it cannot be left empty.
- Keyboard: play, sound and full screen are buttons. In full screen the last one changes to "Exit full screen", with its own icon. The scrubber is a slider; arrow keys seek. Focus inside keeps the controls visible.
- With `[controls]="false"` the player has no keyboard controls. Give users another way to pause a clip that plays for more than five seconds.
- A click on the picture plays or pauses it (mouse and touch only; keyboard uses the play button). On touch, when the controls have faded, the first tap brings them back instead of pausing.
- Motion: the play button morphs into pause. While playing, controls fade after `idleDelay` (1.8 seconds) of rest and come back when the pointer moves or focus enters. Fade and morph follow the [global speed](../terms.md#speed-and-instant); at Instant they switch at once.
- Captions come from projected `<track>` elements. Add them for any clip with speech.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-video-player-radius` | Corner radius of the video; the G2 shape follows it | `--r-card` (20px) |
| `--ruby-video-player-font-size` | Size of the time readout | 12px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- No `autoplay` input. Bind `[playing]="true"` and keep it muted; browsers block unmuted playback that the user did not start, and `playing` then turns back to `false`.
- Only one `src`. Pick a format every target browser plays (MP4 with H.264 is the safe choice).
- Full screen asks the browser for the component's host element. If the browser refuses, nothing happens.
- A `ratio` that differs from the file crops it (see design advice).
