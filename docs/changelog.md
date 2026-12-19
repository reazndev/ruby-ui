# Changelog

The showcase's Changelog page (`/changelog`) is built from the git history by
`tools/changelog/build.mjs`. Each entry shows a type, a title, a short text and links to the
components it touched. Every component page shows its latest change under its title.

## Release policy

During 0.x, a minor release can change or remove public APIs. Patch releases keep them
compatible. A deprecated API stays available until at least the next minor release.
The [peer dependencies](../projects/ui/package.json) define supported Angular versions.
For 0.1.0, use Angular 22.3 or later within Angular 22 and CDK 22.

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
