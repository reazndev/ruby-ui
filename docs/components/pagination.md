---
name: Pagination
group: Navigation
classes: [RubyPagination]
selectors: [ruby-pagination]
showcase: /pagination
summary: Page numbers with previous and next for a list split into pages; reach for it when the user jumps between numbered pages of data
layer: "−1 (tray), +1 (current page thumb)"
related: [table, list, stepper, tabs]
---

# Pagination

Page numbers with previous and next, all in one tray. The current page is a sunken pill that slides
between numbers, and gaps mark skipped pages.

## Use it when / not when

- Numbered pages of a table, a search result or a long list, where the user may want page 9.
- Loading more as the user scrolls, or a single "Load more" button: a button is simpler.
- A flow of steps, each shown once: [stepper](stepper.md).
- Switching between sections of one page: [tabs](tabs.md).
- A list that fits on one page: leave the pagination out, don't show a single "1".

## Quick start

```ts
import { signal, computed } from '@angular/core';
import { RubyPagination } from '@reazndev/ruby-ui/navigation';
// imports: [RubyPagination]

readonly page = signal(1);
```

```html
<ruby-pagination [(page)]="page" [pageCount]="12" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-pagination` | `size: number = 7`<br>`edges: boolean = false`<br>`hrefFor: (page: number) => string \| null = –`<br>`linkFor: (page: number) => RubyPageLink \| null = –`<br>`hasPrevious: boolean = –`<br>`hasNext: boolean = –`<br>`pageLabel: (page: number) => string = –`<br>`label: string = 'Pagination'`<br>from primitive: page, pageCount, disabled<br>`(pageChange): number` |
<!-- api:end -->

## Options

- `pageCount`: the number of pages. Values below 1 show one page.
- `size` (default 7): the most slots shown, gaps included. The showcase uses odd sizes (5, 7, 9).
  On narrow containers the component shows fewer slots by itself so the tray stays inside the width.
- Set `size` and `edges` for an app or a route with
  `provideRubyDefaults({ pagination: { size: 5, edges: true } })` ([configuration](../configuration.md));
  inputs on the element win.
- `label` (default `Pagination`): names the navigation landmark.
- `disabled`: greys out the tray and stops every control.
- `page` (two-way): the current page, counting from 1.
- `linkFor`: a router link per page, in any form `routerLink` takes (commands, a URL tree or a
  URL). Numbers and arrows become links, so Ctrl or Cmd click and middle click open a new tab.
  A plain click also emits `pageChange`, so `[(page)]` moves at once. Return `null` to keep a button.
- `hrefFor`: a native URL per page, for pages outside the Angular router. Numbers and arrows become
  links and load the URL. Return `null` to keep a button.
- `hasNext`: set it when the total is unknown. The numbers run up to the next page and a gap
  follows, `pageCount` is ignored, and Last is hidden. `false` disables Next.
- `hasPrevious`: whether a previous page exists, for cursor paging. Unset, every page after the
  first has one.
- `pageLabel`: the text of each number, such as `(page) => months[page - 1]`. The label is also the
  number's accessible name, so screen readers read what sighted users see. Slots grow to fit it.

## Patterns

For server paging, pass `sortMode="server"` to the table. Fetch the requested page on `pageChange`, and start at page one when `sortChange` emits. The [table example](table.md#server-paging) shows both bindings and how to keep selections across pages.

```html
<!-- A table pager: count from the data, five slots on a small screen -->
<ruby-pagination [(page)]="page" [pageCount]="pageCount()" [size]="5" label="Results pages" />

<!-- Disable while the next page loads -->
<ruby-pagination [(page)]="page" [pageCount]="pageCount()" [disabled]="loading()" />

<!-- Reload when the page changes, without two-way binding -->
<ruby-pagination [page]="page()" [pageCount]="pageCount()" (pageChange)="load($event)" />
```

```ts
readonly total = signal(240);
readonly perPage = 20;
readonly pageCount = computed(() => Math.ceil(this.total() / this.perPage));
```

### Page in the URL

`linkFor` turns numbers and arrows into router links. They open in a new tab on Ctrl or Cmd click
and keep the page on reload. Return a URL tree to change only the `page` query parameter.

```ts
import { inject, input, numberAttribute } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

private readonly router = inject(Router);
private readonly route = inject(ActivatedRoute);
// With withComponentInputBinding(), ?page=3 sets this input.
readonly page = input(1, { transform: numberAttribute });
readonly pageLink = (page: number) =>
  this.router.createUrlTree([], {
    relativeTo: this.route,
    queryParams: { page },
    queryParamsHandling: 'merge',
  });
```

```html
<ruby-pagination [page]="page()" [pageCount]="pageCount()" [linkFor]="pageLink" />
```

### Unknown total or cursor paging

Bind `hasNext` to what the server reports. Keep the cursor of each page you have loaded, so the
numbers up to the current page and Previous can go back. The app fetches and caches the pages.

```ts
readonly page = signal(1);
readonly cursors = signal<(string | null)[]>([null]);
readonly nextCursor = signal<string | null>(null);
```

```html
<ruby-pagination [(page)]="page" [hasNext]="nextCursor() !== null" (pageChange)="load($event)" />
```

## Design advice

- Put it under the content it pages, aligned to the end. The tray is the surface; don't wrap it in a
  card.
- Show the range next to it ("1–20 of 240") in text. The pagination has no count of its own.
- When a filter changes the total, go back to page 1 and let the pager follow.
- Keep the default `size` for wide tables and the smaller size for narrow panels.

## Accessibility and motion

- Each number stays on the same layer as it slides into its slot.
- The host is a navigation landmark named by `label` ("Pagination" by default).
- Previous and Next are labelled "Previous page" and "Next page"; each number is labelled "Page N",
  or with `pageLabel`, by its label.
- With `linkFor` or `hrefFor` the numbers and arrows are links. Tab moves between them, Enter
  follows one, and the current page has `aria-current="page"`. An arrow at either end is a disabled
  button, not a link.
- The arrow at the first or last page is disabled, and it stops being hovered there.
- Motion: the current thumb slides from one number to the next; the hover pill follows the pointer
  across numbers and arrows alike, with no dead zones. When the window of pages moves, the numbers
  glide to their new slots, so the page you clicked travels into place, and pages coming into view
  slide in from the side they come from. Keyboard moves land at once.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-pagination-height` | Height of each page button; the tray adds 3px around it | `--h-md` minus 6px (28px); `--h-lg` minus 6px on phones |
| `--ruby-pagination-radius` | Corner radius of the tray, buttons and highlights | `--r` (pill) |
| `--ruby-pagination-font-size` | Number size | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Page numbers start at 1. For server rendering, pass the same initial `page` on the server
  and in the browser so the current page stays selected during hydration.
- The component doesn't clamp `page`. When `pageCount` shrinks below the current page, set `page` to
  the new last page yourself (the showcase does).
- Gaps (`…`) are plain text, not buttons. The component hides them from screen readers.
- Set `edges` to show first and last buttons when seven page slots fit. With an unknown total only
  First shows.
- `hasNext` switches the pager to an unknown total. Leave it unset when you know `pageCount`.
- Don't navigate again in a `pageChange` handler when you use `linkFor`; the link already did.
