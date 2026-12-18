# Labels

Components show and announce some text of their own: the Close button's name, "No results",
"Loading", the date picker's presets, the save bar's buttons. All of it is in English by default
and comes from one typed object, `RubyLabels`. Give your app its own words with
`provideRubyLabels`.

```ts
import { provideRubyLabels } from '@reazndev/ruby-ui/services';

bootstrapApplication(App, {
  providers: [
    provideRubyLabels({
      close: 'Schliessen',
      dismiss: 'Ausblenden',
      noResults: 'Keine Treffer',
      removeItem: (label) => `${label} entfernen`,
      tagAdded: (tag) => `${tag} hinzugefügt`,
    }),
  ],
});
```

- Pass only the keys you change. The rest keep the labels from the injector above, which is
  English at the root.
- The app's labels can also go in `provideRuby({ labels })` with the rest of the app setup (see
  [configuration.md](configuration.md)). `provideRubyLabels` merges its keys over them, at the root
  in either order and in any part of the app.
- A text that holds a value is a function, such as `removeItem`, `slidePosition` or
  `sortPosition`. It gets the value and returns the whole sentence, so you can put the words in
  your language's order.
- `provideRubyLabels` also works in a route's or a component's `providers`. It merges over the
  app's labels, so a section can change a few of them.
- An input set on one instance still wins: `<ruby-chip removeLabel="Weg">` keeps "Weg" whatever
  the labels say. Inputs such as `placeholder`, `nextLabel` or `copiedLabel` only take their
  default from the labels.
- Read the labels in your own components with `injectRubyLabels()`. `RUBY_LABELS_EN` holds the
  English set.

The full key list is the `RubyLabels` interface in `projects/ui/src/lib/services/labels.ts`,
grouped by component.

Labels are read once, when a component is created. Changing the language at runtime means
creating the components again, for example by reloading the route.
