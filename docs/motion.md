# Motion

## Speed

One global setting: Instant plus five speeds. Every duration is a base value times `--speed`, so
all components keep the same feel at every speed. `prefers-reduced-motion` starts at Instant and
beats a stored speed until the user picks one with `RuMotion.setSpeed()` in the current session.

| Speed | Multiplier | Press | Hover | Move | Enter | Morph |
| --- | --- | --- | --- | --- | --- | --- |
| Instant | ×0 | 0 | 0 | 0 | 0 | 0 |
| Swift | ×0.55 | 50 ms | 83 ms | 143 ms | 176 ms | 264 ms |
| Brisk | ×0.75 | 68 ms | 113 ms | 195 ms | 240 ms | 360 ms |
| Default | ×1 | 90 ms | 150 ms | 260 ms | 320 ms | 480 ms |
| Calm | ×1.35 | 122 ms | 203 ms | 351 ms | 432 ms | 648 ms |
| Slow | ×1.8 | 162 ms | 270 ms | 468 ms | 576 ms | 864 ms |

Tokens: `--t-press --t-hover --t-move --t-enter --t-morph`. JavaScript uses `ms(base)`.

## Easing

| Token | Value | Use |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(.23, 1, .32, 1)` | Entering, reacting to input |
| `--ease-io` | `cubic-bezier(.65, 0, .35, 1)` | Moving from one item to another |
| `--ease-spring` | A damped spring sampled into CSS `linear()` (bounce 0.12, 0.3% overshoot) | Thumbs, menus, sliding numbers, toasts |
| `--ease-bounce` | The same spring at bounce 0.42: about 10.7% overshoot, peaking at 34% of the duration | Toggles, the split accordion, playful moves |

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
6. **Hover sinks, press goes down.** Hover brightens and sinks 0.5px with a tighter shadow; press
   moves 1px down. Nothing lifts on hover.
7. **Popups stay on top.** A surface holding an open popup rises above its siblings.
8. **Instant works.** At speed 0 every state change is immediate and nothing breaks.

## Effects

Confirmed: Text Loop, Sliding Number, Tilt, Progressive Blur, Cursor, Motion Grid. Candidates:
text shimmer/scramble, rolling numbers (NumberFlow), spotlight, magnetic hover, in-view entrance,
change effects (Pow). Details in `components-v1.md`.
