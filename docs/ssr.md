# Server rendering

## Set up

```bash
ng add @angular/ssr
```

Keep `provideRuby` in `app.config.ts`, which the server config merges, so both sides use the same
setup. Check that the app config also provides client hydration:

```ts
import { ApplicationConfig } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideRuby } from '@reazndev/ruby-ui';

export const appConfig: ApplicationConfig = {
  providers: [provideRuby(), provideClientHydration(withEventReplay())],
};
```

Render the same data on the server and on the first client pass. Move browser measurements into
`afterNextRender`. Use the same locale and time zone on both sides for dates.

## What the server renders

- The `ruby-config` and `ruby-palette` style tags, so the first frame has your radius, density,
  fonts and colors. Hydration reuses these tags.
- `data-ruby-appearance` on `<html>`.
- `data-theme` on `<html>` only when `theme.mode` is `'light'` or `'dark'`. With `'system'`, a CSS
  media query picks the theme before any script runs.
- `data-speed` on `<html>` only with `motion.respectReducedMotion: false`, because the server
  cannot see the media query.
- Shaped elements as a CSS fallback with plain rounded corners. They switch to
  [G2 corners](terms.md#g2-corners) once the app runs.

Check the HTML with scripts turned off before you inspect hydration. With a strict content security
policy, see [content security policy](configuration.md#content-security-policy).

## Theme and speed before hydration

The server cannot read localStorage, so a stored pick would apply only after the app starts. Choose
one of two fixes.

If your server knows the picks, for example from a cookie, pass them per request. A speed only
reaches the server HTML with `respectReducedMotion: false`.

```ts
provideRuby({
  theme: { mode: cookieTheme, persist: false },
  motion: { speed: cookieSpeed, persist: false, respectReducedMotion: false },
});
```

If the picks stay in the browser, copy them onto `<html>` before the first paint with a script in
the `<head>` of `index.html`. Under a strict CSP, give it the page's nonce.

```html
<script>
  try {
    var html = document.documentElement;
    var theme = localStorage.getItem('ru-theme');
    if (theme === 'light' || theme === 'dark') html.setAttribute('data-theme', theme);
    var speed = localStorage.getItem('ru-speed');
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches && sessionStorage.getItem('ru-speed-chosen') !== '1';
    if (/^[0-3]$/.test(speed || '') && !reduce) html.setAttribute('data-speed', speed);
  } catch (e) {}
</script>
```

## Font preloading

This applies to the Ruby appearance. Base uses the system font.

The global stylesheet loads its fonts with `font-display: swap`. The build renames the bundled font
files with a hash, so a preload in `index.html` cannot name them reliably. To preload, serve the
fonts yourself.

Copy the files with an `assets` entry in `angular.json`:

```json
{ "glob": "*.woff2", "input": "node_modules/@reazndev/ruby-ui/fonts/figtree-round", "output": "fonts" }
```

Turn off the bundled faces and declare your own in `styles.scss`, one for each weight you use:

```scss
@use '@reazndev/ruby-ui/styles/ruby' with ($fonts: false);

@each $weight in 300, 400, 450, 500, 550, 600, 650, 700, 750, 800, 900 {
  @font-face {
    font-family: 'Figtree Round';
    font-weight: $weight;
    font-display: swap;
    ascent-override: 90%;
    descent-override: 30%;
    line-gap-override: 0%;
    src: url('/fonts/FigtreeRound-#{$weight}.woff2') format('woff2');
  }
}
```

Then preload the weights above the fold in `index.html`:

```html
<link rel="preload" href="/fonts/FigtreeRound-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/FigtreeRound-500.woff2" as="font" type="font/woff2" crossorigin>
```
