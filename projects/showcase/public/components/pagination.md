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

## Example structure

```text
ruby-pagination
```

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
| `ruby-pagination` | `size: number = 7`<br>`edges: boolean = false`<br>`hrefFor: (page: number) => string \| null = –`<br>`label: string = 'Pagination'`<br>from primitive: page, pageCount, disabled<br>`(pageChange): number` |
<!-- api:end -->

## Options

- `pageCount`: the number of pages. Values below 1 show one page.
- `size` (default 7): the most slots shown, gaps included. The showcase uses odd sizes (5, 7, 9).
  On narrow containers the component shows fewer slots by itself so the tray stays inside the width.
- `label` (default `Pagination`): names the navigation landmark.
- `disabled`: greys out the tray and stops every control.
- `page` (two-way): the current page, counting from 1.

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

## Design advice

- Put it under the content it pages, aligned to the end. The tray is the surface; don't wrap it in a
  card.
- Show the range next to it ("1–20 of 240") in text. The pagination has no count of its own.
- When a filter changes the total, go back to page 1 and let the pager follow.
- Keep the default `size` for wide tables and the smaller size for narrow panels.

## Accessibility and motion

- Each number stays on the same layer as it slides into its slot.
- The host is a navigation landmark named by `label` ("Pagination" by default).
- Previous and Next are labelled "Previous page" and "Next page"; each number is labelled "Page N".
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

- Pages are numbered from 1; `page` is 1-based.
- The component doesn't clamp `page`. When `pageCount` shrinks below the current page, set `page` to
  the new last page yourself (the showcase does).
- Gaps (`…`) are plain text, not buttons. The component hides them from screen readers.

- Set `edges` to show first and last buttons when seven page slots fit. Supply `[hrefFor]="pageUrl"` with `pageUrl = (page: number) => "?page=" + page` for native numbered links. Return `null` for a button.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyPagination } from '@reazndev/ruby-ui/navigation';

@Component({
  selector: 'app-example',
  imports: [RubyPagination],
  templateUrl: './example.html',
})
export class Example {}
```

```html
<ruby-pagination
  [pageCount]="12"
  [page]="1"
/>
```
