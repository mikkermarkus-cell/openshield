# OpenShield 0.2.0 implementation and verification

Phase 1 extends the existing local-first application. The work used a separate checkout of the public repository at `503aed6`, leaving the original checkout and source archive intact. The production server remains a static build. The Apache 2.0 license remains in place.

## Frontend

The URL, message, and email tools share a results component. It presents outcome, evidence sections, indicator severity, protective actions, and the limitations for the selected scanner. Email results identify the fields available to inspect. Over-limit input has immediate error feedback, and textarea or URL edits clear stale assessments. Outcome headings receive focus on successful submission. The skip link has an explicit focus position, and the mobile menu button takes focus when activated. This keeps first-Tab navigation and Escape dismissal usable in Windows WebKit. The blue and teal identity, homepage, routing, themes, and language settings remain familiar.

## Core engine

Core now separates validation and normalization, parsing and detection, evidence aggregation, and risk assessment. It adds defanged address and hostname-formatting checks, compares visible and actual hostnames in supported link formats, and broadens bilingual rules around sensitive-information requests, account access, parcel issues, and payments. The legacy entry points, error shape, score, and risk values remain available. No-indicator and insufficient-information outcomes are distinct.

## Optional backend

Shared exports a versioned hostname-only request contract, typed response and availability states, and a local consent gate. Contract tests use reserved domains and a local provider double. A real lookup would still require an independently reviewed API, provider selection, credentials, rate and concurrency limits, privacy validation, and provider retention checks. The current scanners have no provider wiring. [Contract and integration design](threat-intelligence.md)

## Security and privacy review

- The engine validates input sizes before parsing and inspects a bounded number of distinct links. The result carries evidence categories and, for direct URL scans, a parsed hostname.
- A folded duplicate address header previously could be treated as unambiguous. Repeated headers now stay ineligible for domain comparisons. Tests cover folded duplicates and protect against returning embedded destinations, header values, or excerpts.
- Review caught a link-parsing ambiguity when another quoted attribute contained text resembling an href. The parser now reads an entire attribute before choosing the actual href. A regression verifies the destination's HTTP and extension signals. The strongest result heading describes the combination, and low-weight observations alone stay in the standard warning state.
- Pasted markup stays inert. The production CSP disables programmatic connections and form submissions. The browser suite verifies no input-dependent requests, markup insertion, or persistence during scans. The app has no analytics.
- The initial lockfile audit flagged five development-tool advisory entries, including two critical Tinypool entries. Vitest 4.1.12 removed the affected dependency and updated its mock tooling. The post-upgrade registry audit reported zero advisories. [Vitest migration guide](https://v4.vitest.dev/guide/migration.html) and [patched Vitest release](https://github.com/vitest-dev/vitest/releases/tag/v4.1.12)
- The scanner cannot authenticate senders, inspect live destinations, or verify domain reputation. A host or browser extension remains outside the app’s privacy boundary. [Known limitations](limitations.md)

## Evaluation and performance

| Metric                                 |    v0.1.0 |    v0.2.0 |
| -------------------------------------- | --------: | --------: |
| Precision                              |     72.7% |     81.3% |
| Recall                                 |     61.5% |      100% |
| False-positive rate                    |     25.0% |     25.0% |
| False-negative rate                    |     38.5% |        0% |
| Median milliseconds per synthetic scan |    0.0151 |    0.0187 |
| Minified JavaScript                    | 268.23 kB | 277.99 kB |
| Gzipped JavaScript                     |  86.70 kB |  90.01 kB |

Both engines ran the same 31 synthetic inputs using Node 24.22.3 on the same machine. The classification metrics use 25 labeled cases and exclude six ambiguous or incomplete cases. The benchmark provides no estimate of real-world accuracy. The observed bundle and engine time both increased. No new production dependency was introduced. [Reproduction and dataset methodology](evaluation.md)

## Verification and release

- Baseline verification reproduced 40 unit and integration test passes and the v0.1.0 production build.
- The v0.2.0 Vitest suite passed 84 tests across five files. It includes 16 optional-provider contract cases. The mobile Chromium development smoke test verified a defanged URL, focused result, and no horizontal overflow at 360 px.
- The browser suite runs eight scenarios per engine in Chromium, Firefox, and WebKit. It covers all three scanner forms, desktop and mobile layouts, keyboard navigation and focus, reduced motion, bilingual controls, both themes, the privacy boundary, and automated accessibility. The suite reloads after reduced-motion emulation and gives the full multi-page accessibility check a separate time budget. See the [CI workflow and runs](https://github.com/mikkermarkus-cell/openshield/actions/workflows/ci.yml) for the published commit’s run status.
- The release updates workspace versions, changelog, roadmap, locked dependencies, and verification instructions. The source branch and commit can be inspected in the [public repository](https://github.com/mikkermarkus-cell/openshield). Package publication and deployment are outside this release.

## Remaining work

The next phase should use a larger independently reviewed evaluation set, extend Unicode and language coverage, and run manual assistive-technology testing. A broader test corpus should include real-world text patterns reconstructed as harmless fixtures. Live reputation lookup requires a separate implementation and privacy review.
