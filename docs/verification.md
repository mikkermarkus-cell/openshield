# OpenShield 0.1.0 implementation and verification

## Implemented

- Strict TypeScript workspace with reusable ESM analysis packages and generated declarations.
- Local URL, message, and email analysis with bilingual explanations, weighted heuristic risk levels, and protective actions.
- Eight responsive React pages with English and Estonian localization, light and dark themes, keyboard navigation, and reduced-motion support.
- Repository governance files, issue and pull request templates, GitHub Actions CI, and static hosting documentation. The repository’s Apache 2.0 license is preserved.

## Verified locally

| Check                        | Result                                                                                                                                                                                                  |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frozen pnpm install          | Lockfile installed successfully with pnpm 11.25.0                                                                                                                                                       |
| Prettier, ESLint, TypeScript | Formatting, lint, and strict type checking passed                                                                                                                                                       |
| Vitest                       | 40 tests passed, including syntax errors, rule matches, false positives, input limits, and engine integration                                                                                           |
| Playwright                   | 5 Chromium scenarios passed against the production build                                                                                                                                                |
| Accessibility                | Keyboard navigation and focus checks passed. Axe found no violations in the configured WCAG 2.0/2.1 A/AA rules on all eight pages in both themes                                                        |
| Privacy                      | All three scanners produced no input-dependent network requests or app persistence. Submitted markup remained inert. Chromium issued ordinary requests for the local favicon during fragment navigation |
| Production output            | Vite built a static site with relative assets, the production CSP, and license notices. The build loaded and analyzed a sample email from a plain static server under a subdirectory                    |
| Library output               | Node imported the compiled workspace package and ran all three public functions                                                                                                                         |

Local checks used Node.js 24.22.3 and Chromium 156. The GitHub Actions workflow is configured for push and pull request events. [View CI runs on GitHub.](https://github.com/mikkermarkus-cell/openshield/actions/workflows/ci.yml)

## Limitations

OpenShield assesses visible text using heuristics. It cannot authenticate senders, inspect live destinations, resolve shortened links, or verify domain reputation. Real scams can pass and legitimate content can trigger findings. Pattern coverage is limited to English and Estonian. Automated Chromium and axe coverage does not establish cross-browser behavior or full accessibility conformance. [Known limitations](limitations.md)

## Future work

Expand rule coverage with synthetic feedback, evaluate broader Unicode and defanged-link detection, and test Firefox, WebKit, and assistive technologies. [Roadmap](../ROADMAP.md)
