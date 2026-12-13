# Changelog

The showcase's Changelog page (`/changelog`) is built from the git history by
`tools/changelog/build.mjs`. Each entry shows a type, a title, a short text and links to the
components it touched. Pages changed in the last 14 days get a dot in the sidebar, and every
component page shows its latest change under its title.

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

Commits from before this convention get their title, text, type and components from
`tools/changelog/notes.json`, keyed by short hash. `"skip": true` hides one. Everything up to
`build.until` (the first build, 2026-11-19 and 2026-11-20) is one entry.

When removing a guide, record its key and display name in the `retired` map in
`tools/changelog/notes.json`. Old entries keep the label without linking to a missing page.
