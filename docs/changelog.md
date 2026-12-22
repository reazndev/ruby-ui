# Changelog

The showcase's Changelog page (`/changelog`) is built from the git history by
`tools/changelog/build.mjs`. Each entry shows a type, a title, a short text and links to the
components it touched. Every component page shows its latest change under its title.

## Release policy

From 1.0.0, Ruby UI follows [semantic versioning](https://semver.org). A major release can change
or remove public APIs, a minor release adds to them, and a patch release fixes bugs.

The public API is:

- Everything exported from `@reazndev/ruby-ui` and its entry points, except names marked
  `@internal`.
- Selectors, inputs, outputs, slots, `exportAs` names and the default of each input.
- The `--ruby-<component>-<knob>` variables and global tokens in [restyling.md](restyling.md), and
  the SCSS entry points and mixins listed there.
- The keys of `RubyLabels`. A minor release can add a key, so type your own labels as
  `Partial<RubyLabels>`.

These can change in any release: the elements and `data-*` attributes inside a component unless
restyling.md lists them, pixel-level visual changes, and the wording of default labels.

**Experimental.** The `pixel`, `effects`, `showpiece`, `signature`, `gradient` and `ai` entry
points, and `RubyChartBase`, can change in a minor release. Each change is
in the changelog, and each guide says so at the top.

**Deprecation.** A public API is marked `@deprecated`, with its replacement, for at least one minor
release before a major release removes it.

**Angular and ng-primitives.** The [peer dependencies](../projects/ui/package.json) define the
supported versions. Support for a new Angular major arrives in a Ruby UI major. ng-primitives is
still at 0.x, so a minor release of Ruby UI can move to its next minor version. Update both
together.

The changelog groups entries by version and date. Add a `Breaking: yes` trailer to any
commit that requires an app change. Describe the migration in the commit body.
After publishing, record the package version and its Git commit in `tools/changelog/notes.json`.
The generator assigns remaining commits to the version in `projects/ui/package.json`.

## Writing a commit

The subject becomes the entry's title and the body becomes its text, so write both for someone
who uses the library, not for the code reviewer. Add these trailers at the end of the body:

```
Fill the rating meter from the left

Hovering an empty rating grew the fill from the middle. It now sweeps in
from the first star.

Changelog: Fixed
Component: rating, fuse
```

| Trailer | Values | Required |
| --- | --- | --- |
| `Changelog` | `Added`, `Changed`, `Fixed`, `Removed`, or `skip` for commits users won't notice (tooling, docs, showcase-only tweaks, refactors) | Yes |
| `Component` | Guide names from `docs/components` (file name without `.md`), comma-separated | No. Without it, the changed files map to components through the guides |

- Body text is plain: paragraphs, and lists with `- `. No other markdown.
- A commit without a `Changelog` trailer is still listed when it touches `projects/ui`, with its
  type guessed from the first word of the subject. Add the trailer rather than relying on that.

## Updating the page

```bash
node tools/changelog/build.mjs            # writes changelog.json and latest.ts
node tools/changelog/build.mjs --report   # lists each commit with its type and components
```

Run it after committing and commit the output (`projects/showcase/public/changelog.json`,
`projects/showcase/src/app/pages/changelog/latest.ts`) in a follow-up commit with
`Changelog: skip`. The script fails if a `Component` trailer names a guide that doesn't exist.

## Older commits

The 166 entries through PR #194 live in `tools/changelog/archive.json`. They keep their original
IDs and versions. The generator puts new entries above them. The 81 commits that replaced the
old history use `Changelog: skip` to avoid duplicates.

To override a newer entry, add its short commit hash to `commits` in
`tools/changelog/notes.json`. Set `"skip": true` to hide it.

When removing a guide, record its key and display name in the `retired` map in
`tools/changelog/notes.json`. Old entries keep the label without linking to a missing page.
