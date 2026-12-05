# Static deployment

From the repository root, run `pnpm install --frozen-lockfile` and `pnpm build`. Serve the contents of `apps/web/dist` from any static HTTPS host. The site uses relative asset URLs and hash navigation, so it works from the origin root or a subdirectory with a trailing slash. Paths such as `#/email` reach the same `index.html`. No server-side route rewrites, runtime Node process, or environment variables are required.

For GitHub Pages, use the built directory as the Pages artifact if a maintainer chooses to configure a deployment workflow. The supplied CI workflow builds and uploads the verified website as a GitHub Actions artifact.

The build includes the project license and third-party license notices. Keep these files together when distributing the site.

## Production headers

Where configurable, serve these response headers on HTML. The build already includes a meta CSP for hosts that cannot set HTTP headers. The `frame-ancestors` directive requires an HTTP header.

```http
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; frame-ancestors 'none'
Referrer-Policy: no-referrer
X-Content-Type-Options: nosniff
```

Serve the HTML with revalidation, and cache fingerprinted assets immutably if available. Preserve JavaScript and CSS MIME types. Keep injection of analytics or other platform scripts disabled.

Before sharing a hosted instance, load its root, open a direct scanner fragment, and test a harmless fixture with browser network tools open. Check the browser console for CSP or asset errors.
