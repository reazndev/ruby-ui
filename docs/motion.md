# Motion

## Speed

One global setting: Instant plus three speeds. Every duration is a base value times `--speed`, so
all components keep the same feel at every speed. `prefers-reduced-motion` starts at Instant and
beats a stored speed until the user picks one with `RuMotion.setSpeed()` in the current session.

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
| `--ease-spring` | A damped spring sampled into CSS `linear()` (bounce 0.12, 0.3% overshoot) | Thumbs, menus, sliding numbers, toasts |
| `--ease-bounce` | The same spring at bounce 0.42: about 10.7% overshoot, peaking at 34% of the duration | Toggles, the accordion, playful moves |

One formula in `foundations/motion/spring.ts` (mirrored by `tokens.spring()` in SCSS) serves every
spring, so CSS and JS move together. Scaling a spring's duration keeps its shape.

- `springEasing(bounce)`: the CSS `linear()` string. `RuMotion.spring` and `RuMotion.bouncy` hold
  the two presets (`RU_BOUNCE.calm`, `RU_BOUNCE.bouncy`).
- `springCurve(bounce)`: the same curve as a function of progress, for per-frame JS.
- `RuSpring`: a value that springs to a target over a duration and keeps its velocity when the
  target changes mid-flight, so an interrupted toggle reverses smoothly. Read it with `at(now)`
  once per frame; drive the frames with `RuShapeAnimator` (see design.md, Animated redraws).

## Rules for every component

1. **Origin.** Motion starts where the user acted. A popup grows from the element that opened it
   (`originFrom(trigger, popup)` points `transform-origin` at the trigger's centre). Never from a
   centre or a fixed corner.
2. **Direction.** Content that changes moves in the direction of travel: moving right, the old
   content leaves left and the new arrives from the right (`swapContent`).
3. **Motion blur.** Travelling things get a short blur along their axis that peaks mid-way
   (`motionBlur`, an SVG `feGaussianBlur` with `stdDeviation="x 0"`). Keep it a smear: about
   1.2px on text and up to 1.8px on moving surfaces.
4. **Easing.** Item-to-item moves use `--ease-io`; entering and reacting use `--ease-out` or the
   spring.
5. **No dead zones.** In toolbars, menus and tab bars the nearest item is always hovered
   (`hoverZone`). Gaps stay visible; only hit detection changes.
6. **Push in, never move.** Nothing moves up or down on hover or press. Hover brightens, tightens
   the shadow and pushes the whole control back a little (`scale: var(--push-hover)`, 0.985);
   press pushes it further (`--push`, 0.955), drops the shadow and adds an inner shadow. Pushing
   eases in at hover speed and eases back out at move speed. The push is the `scale` property, so
   it never fights a component's own `transform`; a control with its own `transition` list adds
   `interactions.$push-transition` to it. Cards, rows and dropzones push only on press, and less
   (`--push-surface`, 0.99, via `still-on-hover`). Controls whose label sits over a separate
   surface (segmented options, dock icons, gallery strips, roster faces) do not push at all
   (`still`). Floats and fused surfaces measure their trigger or items at rest, so a push never
   drags them.
7. **Popups stay on top.** A surface holding an open popup rises above its siblings.
8. **Instant works.** At speed 0 every state change is immediate and nothing breaks.
9. **Off screen stops.** Canvases, marquees, text loops and other script-driven loops pause when they
   leave the viewport or the tab is hidden. Pure CSS loops such as the text shimmer are left to the
   browser. The showcase's live previews return to their resting state when
   their card leaves view, so they never come back mid-animation.

## Effects

Each effect has one version since the picks: sliding number (digit roll), number flow (spring
roll), text loop (letter stagger), text shimmer (soft sweep), text scramble, text reveal (blur),
animate height (height and fade), content swap (slide and blur), in view and stagger (fade and
rise), layout transition (spring, blur only while travelling), tilt and spotlight, progressive
blur. Magnetic hover was cut. Details in `components-v1.md` and `api.md`.

### Rolling numbers and screen readers

A sliding number announces its new value politely by default. Set `announce="false"` where another
element already exposes the value: a slider thumb, a spinbutton (time field segments), a split
pane divider. The slider takes `valueText`, a function from value to the words a screen reader
reads (for example "Slow" for 5); unset, it reads the number.
