# Site color preview

Create a Turnstile widget for the site hostname. Set the public key in the site's HTML
with `<meta name="turnstile-site-key" content="PUBLIC_KEY">`. Store the private key in
the Worker's `TURNSTILE_SECRET` secret. Allow challenges.cloudflare.com in the site's
script and frame policies. Deploy the site and Worker together. The form loads Turnstile
only on ui.rubylabs.design. It sends no requests without a verification token.

The Worker accepts a form POST with a URL and a single-use token. It rejects
unverified requests before looking up a cached palette or opening a browser.
Each render uses an isolated context with scripts off. Only the main document
and stylesheets load. Sites that paint entirely with JavaScript may return no colors.
