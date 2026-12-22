# Motion

## Speed

One global setting: Instant plus three speeds. Every duration is a base value times `--speed`, so
all components keep the same feel at every speed. `prefers-reduced-motion` starts at Instant and
beats a stored speed until the user picks one with `RubyMotion.setSpeed()` in the current session.

An app sets the starting speed with `provideRuby({ motion: { speed } })`: `'instant'`, `'swift'`,
`'default'` (the default) or `'calm'`, or the index `0` to `3`. A stored user pick still wins.
`respectReducedMotion: false` keeps the configured speed under reduced motion, and
`persist: false` neither reads nor writes the stored pick. See [configuration.md](configuration.md).

The four speeds are the only ones. Custom factors are not supported, and neither is setting
`--speed` in CSS: `RUBY_SPEEDS` in `foundations/motion/motion.ts` is the one table, `$speeds` in
`_tokens.scss` mirrors it (a test keeps them equal), and scripted animations read the table, so a
CSS-only factor would make CSS and script timings drift apart.

| Speed | Multiplier | Press | Hover | Move | Enter | Morph |
| --- | --- | --- | --- | --- | --- | --- |
| Instant | ×0 | 0 | 0 | 0 | 0 | 0 |
| Swift | ×0.55 | 50 ms | 83 ms | 143 ms | 176 ms | 264 ms |
| Default | ×0.875 | 79 ms | 131 ms | 228 ms | 280 ms | 420 ms |
| Calm | ×1.35 | 122 ms | 203 ms | 351 ms | 432 ms | 648 ms |

Tokens: `--t-press --t-hover --t-move --t-enter --t-morph`. JavaScript uses `ms(base)`.

## Easing

| Token | Value | Use |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(.23, 1, .32, 1)` | Entering, reacting to input |
| `--ease-io` | `cubic-bezier(.65, 0, .35, 1)` | Moving from one item to another |
| `--ease-drawer` | `cubic-bezier(.32, .72, 0, 1)` | Drawers and sheets sliding in |

Every move stops at its target. If the target changes mid-move, `RubySpring` starts the next
ease-out from the current position. It discards the old velocity so the move can reverse at once.

The legacy tokens `--ease-spring` and `--ease-bounce` both use `--ease-out`. The SCSS
`spring()` function, `RubyMotion.spring` and `RubyMotion.bouncy` use the same curve. Existing
bounce arguments have no effect.

### RubySpring

`RubySpring`, from `@reazndev/ruby-ui`, holds one number that moves with the ease-out curve. You
pass the clock in, usually the `now` of an animation frame.

| Member | What it does |
| --- | --- |
| `new RubySpring(value)` | Starts at rest at `value`. |
| `to(target, duration, now)` | Starts a move from the value at `now` to `target`. A duration of 0 lands at once. |
| `aim(target)` | Changes the target of the running move without restarting it, so it still lands on time. |
| `at(now)` | The value at `now`. |
| `settled(now)` | `true` once the move is over. Stop your animation loop here. |
| `target` | Where the move ends. |

Use `aim` when the destination shifts during a move, for example when the item you are sliding to
resizes. `aim` on a settled spring jumps to the new value. Use `to` to animate there.

```ts
const spring = new RubySpring(0);
spring.to(120, inject(RubyMotion).ms(260), performance.now());

const frame = (now: number) => {
  element.style.translate = `${spring.at(now)}px`;
  if (!spring.settled(now)) requestAnimationFrame(frame);
};
requestAnimationFrame(frame);
```

## Rules for every component

1. **Origin.** Motion starts where the user acted. A +1 popup with a trigger starts inside its trigger's
   outline and grows toward its final position. Reveal the content at its normal size, starting
   at the edge nearest the trigger. Keep text still as the edges move. On close, shrink the
   popup back into the trigger from its current position, even if placement has flipped.
   Use Enter for opening and Move for closing. At Default speed that’s 280 ms in and 228 ms out.
2. **Direction.** Content that changes moves in the direction of travel: moving right, the old
   content leaves left and the new arrives from the right (`swapContent`).
3. **Motion blur.** Travelling things get a short blur along their axis that peaks mid-way
   (`motionBlur`, an SVG `feGaussianBlur` with `stdDeviation="x 0"`). Keep it a smear: about
   1.2px on text and up to 1.8px on moving surfaces. A surface that eases out on its own, such as
   the phone drawer, passes `follow` so the blur tracks its real speed: strongest at the start,
   gone as it settles. A mid-way peak there blurs the surface while it is almost still. A bar or
   card that rises into view, such as the save bar or a toast, stays sharp: a vertical blur smears
   its lines of text into each other, and with no start point in view it reads as bad focus.
4. **Easing.** Item-to-item moves use `--ease-io`. Entrances and reactions use `--ease-out`.
   Moves the keyboard started land at once (`lastModality()` in `foundations/interactions`): a
   held arrow key must never trail behind a sliding highlight.
5. **No dead zones.** In toolbars, menus and tab bars the nearest item is always hovered
   (`hoverZone`). Gaps stay visible; only hit detection changes.
6. **Push in, never move.** Nothing moves up or down on hover or press. The button face, label,
   icon, spinner, hold fill and focus ring scale together on hover (`--push-hover`, 0.985) and press
   (`--push`, 0.955). The hit area stays fixed so the pointer can rest on the edge.
   `interactions.push` keeps the scaling element on the same layer at rest with `will-change: scale`.
   That keeps text from snapping to a different pixel when the animation ends. Use
   `interactions.still` on a stationary host. Buttons apply the hint to the label and icon
   together inside that host.
   Hover tightens the shadow. Pressing replaces it with an inner shadow.
   The press eases in at hover speed and back out at move speed. It uses
   `scale` so it can run alongside a component's own `transform`. Controls with a `transition` list
   add `interactions.$push-transition` to it. Cards, rows and dropzones push only on press, and less
   (`--push-surface`, 0.99, via `still-on-hover`). Controls whose label sits over a separate
   surface (segmented options, dock icons, gallery strips, roster faces) do not push at all
   (`still`). Floats and fused surfaces measure their trigger or items at rest, so a push never
   drags them.
7. **Popups stay on top.** A surface holding an open popup rises above its siblings.
8. **Instant works.** At speed 0 every state change is immediate and nothing breaks.
9. **Staggers stay short.** A group's last item starts within 360 ms at speed ×1
   (`RUBY_STAGGER_BUDGET`, `staggerStep()`); long groups close the gap between items.
10. **Off screen stops.** Canvases, marquees, text loops and other script-driven loops pause when they
   leave the viewport or the tab is hidden. Pure CSS loops such as the text shimmer are left to the
   browser. The showcase's live previews return to their resting state when
   their card leaves view, so they never come back mid-animation.
11. **One box between neighbours.** When the pointer moves from one trigger to the next and each
   has its own float (tooltips, a breadcrumb's sibling menu), the floats read as one box: the new
   one starts from the old one's place and size, eases into its own, and the content swaps in the
   direction of travel. Use `RubyFloatGlide` (`overlays/float-glide.ts`) with a trigger cooldown, so
   ng-primitives replaces the old float at once; never close one and open another.
12. **Keep the last frame steady.** The last moving frame and the resting frame should line up,
    including the text. Check both the layout size and how the browser paints the text.

### Checking the last frame

Pause the animation at 99.5% in DevTools. Capture the text, finish the animation, wait for any
enter class to disappear and capture it again. Try fractional positions at 1×, 1.25× and 2×.
Use a still label and keep the pointer away so a blinking caret or a hover cannot affect the comparison.

- If the box changes size, use `layoutSize` from `foundations/shape/box` for border-box keyframes.
  It preserves fractional pixels and ignores ancestor transforms. `offsetWidth` and `offsetHeight`
  round to whole pixels.
- If the box stays put but the glyphs shift, the browser may have dropped the layer it used during
  the animation. Add `@include interactions.stable-text` to the moving box's persistent selector.
  The hint needs to survive the end of the animation. `interactions.push` already includes it.
  Keep it local. A transform layer can change stacking and the containing block for positioned
  children. Avoid giving every row in a long list or every letter its own layer.

## Effects

Each effect has one version since the picks: sliding number (digit roll), number flow (eased
roll), text loop (letter stagger), text shimmer (soft sweep), text scramble, text reveal (blur),
animate height (height and fade), content swap (slide and blur), in view and stagger (fade and
rise), layout transition (ease-out, blur only while travelling), tilt and spotlight, progressive
blur. Magnetic hover was cut. Details in `components-v1.md` and `api.md`.

### Rolling numbers and screen readers

A sliding number announces its new value politely by default. Set `announce="false"` where another
element already exposes the value: a slider thumb, a spinbutton (time field segments), a split
pane divider. The slider takes `valueText`, a function from value to the words a screen reader
reads (for example "Slow" for 5); unset, it reads the number.

## Using motion in an app

The rules above mention `swapContent`, `RubyFloatGlide`, `RUBY_STAGGER_BUDGET` and `staggerStep`.
These are internal and not exported. For app code use
[content swap](components/content-swap.md), [popover](components/popover.md)
and [in-view and stagger](components/in-view-and-stagger.md).

For a duration in milliseconds, call `inject(RubyMotion).ms(base)` in an
injection context. Import `RubyMotion` from `@reazndev/ruby-ui`.
