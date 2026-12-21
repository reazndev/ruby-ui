# Site color preview

The Worker accepts a form POST with a URL from the showcase's origins. Each visitor
has a request limit, and renders have a tighter limit per visitor and in total.
Cached palettes skip the browser. Each render uses an isolated context with scripts
off. Only the main document and stylesheets load. Sites that paint entirely with
JavaScript may return no colors.
