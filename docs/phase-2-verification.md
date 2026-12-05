# OpenShield v0.3.0 implementation and verification

## Executive summary

Smart Scanner is the main scanning form on the homepage. It accepts a pasted URL, SMS, message, or email, explains its inferred type, and allows manual selection of an existing analyzer. The specialized URL, message, and email routes remain available. Phase 2 starts from the released v0.2.0 commit `629154b654f4d190f49d0cfa99b1cc9a3ba37fc2`. The workspace packages are versioned at 0.3.0 and retain the Apache 2.0 license.

## Frontend

The existing navy and teal identity, page hierarchy, language and theme settings, and specialized routes remain recognizable. The homepage puts the scanner in the primary layout. The shared form handles examples, paste, clear, keyboard mode selection, validation, and mode-specific bounds. Results show the inferred format, the selected analyzer when overridden, warning explanations, recommendations, and analysis limits. Expandable details group technical context and observations. Results receive focus when the scan completes.

The English and Estonian interfaces were tested in light and dark themes and at mobile and desktop widths. The browser suite caught a WebKit issue where a mode change moved keyboard focus without drawing the indicator. The visible label now reflects the native control’s focus. Local desktop, mobile, and result screenshots were captured.

## Core engine

`analyzeSmart(input, mode)` returns a typed status and classification explanation alongside an existing `Assessment`. Complete and malformed address-shaped inputs reach URL validation. Pasted email headers take precedence over embedded links. A message with inspectable links uses the message analyzer and receives a mixed label. Short input with no warning evidence can receive an insufficient result. Manual mode bypasses the inferred choice and validates the selected analyzer’s size bound before parsing.

Common formatting alone can appear as an observation. Mixed-script domain evidence and warnings supported by other evidence still appear in the assessment. A standalone optional gift-card purchase offer contributes less suspicion. A related request to share a code remains a warning. A regression also checks that bracketed text without an IPv6-shaped separator is treated as incomplete. [Public interfaces](core-api.md)

## Backend readiness

The hostname-only provider contract now accepts an optional abort signal and defines a cancelled result. It distinguishes cancellation from a future adapter’s timeout. Deterministic local doubles verify cancellation and timeout behavior. The scanners run locally, and a live lookup would require a separately reviewed provider and server. [Provider design](threat-intelligence.md)

## Security and privacy

- The production CSP restricts scripts, assets, connections, and form submissions. The scanner passes input to local parsers and renders results as text.
- Smart Scanner keeps input and results in page memory. Theme and language remain the only application preferences stored in the browser.
- Clipboard reads occur when users activate Paste. Summary copies contain localized classifications, findings, next steps, and limitations. Original text, pasted addresses, and parsed hostnames are omitted. The browser controls clipboard permissions and retention.
- Browser tests exercised inert markup, unchanged navigation, no input-dependent requests, no additional storage, and summary redaction using synthetic data. Real OS permission prompts and manual screen-reader behavior remain to be tested.
- The frozen dependency lockfile and CI workflow match v0.2.0. No runtime dependency was added. The registry audit reported zero advisories at verification time. [Threat model](threat-model.md)

## Evaluation

| Fixture set          | Version |  TP |  FP |  TN |  FN | Precision | Recall | False-positive rate | False-negative rate |
| -------------------- | ------- | --: | --: | --: | --: | --------: | -----: | ------------------: | ------------------: |
| Historical, 31 cases | v0.2.0  |  13 |   3 |   9 |   0 |     81.3% |   100% |               25.0% |                0.0% |
| Historical, 31 cases | v0.3.0  |  13 |   0 |  12 |   0 |      100% |   100% |                0.0% |                0.0% |
| Expanded, 160 cases  | v0.2.0  |  33 |   9 |  62 |  16 |     78.6% |  67.3% |               12.7% |               32.7% |
| Expanded, 160 cases  | v0.3.0  |  33 |   0 |  71 |  16 |      100% |  67.3% |                0.0% |               32.7% |

The expanded set includes 49 positive, 71 negative, 21 ambiguous, and 19 incomplete cases. The final Smart Scanner matched all 124 expanded routing labels included in the routing comparison. An initial routing check exposed a bracketed-placeholder classification issue. The fix requires an IPv6-shaped separator before selecting URL mode and has a separate regression using a different placeholder.

The historical 31 fixtures are unchanged. The expanded fixtures are synthetic and author-reviewed. The benchmark excludes ambiguous and incomplete labels from the confusion matrix and keeps them visible in the per-case output. These results do not establish real-world detection accuracy. [Evaluation methodology and commands](evaluation.md)

## Performance

| Local measurement                               |     v0.2.0 |     v0.3.0 |
| ----------------------------------------------- | ---------: | ---------: |
| Historical fixed-mode median per analysis       | 0.01658 ms | 0.01756 ms |
| Expanded fixed-mode median per analysis         | 0.02013 ms | 0.02093 ms |
| Expanded automatic scan median per analysis     |          — | 0.02180 ms |
| Production JavaScript                           |  277.99 kB |  286.62 kB |
| Production JavaScript, gzipped                  |   90.01 kB |   92.61 kB |
| Production CSS                                  |   17.78 kB |   18.24 kB |
| Chromium median homepage first contentful paint |     168 ms |     196 ms |
| Chromium median URL form submit to result DOM   |    16.9 ms |    20.4 ms |

In the expanded synthetic benchmark, automatic routing and its result envelope added about 0.00087 ms per scan relative to v0.3.0’s preselected modes. Timing used the same Node 24.22.3 runtime and compiled engines in a serial run. The browser comparison used production previews on loopback, one headless Chromium process at 1440 × 1000, reduced motion, fresh browser contexts, alternating versions, and 11 measured rounds after one warm-up. It recorded First Contentful Paint on the homepage and measured submission to the first result heading in the DOM on the common URL route with a reserved synthetic URL. These local medians show a larger bundle and slower rendering in this run. They vary with machine load and frame scheduling.

## Verification and publication

| Check                                                                        | Result                                                                                                                 |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Independently reproduced v0.2.0 baseline                                     | 84 unit and integration tests and 24 browser tests passed. Production build and historical fixture results reproduced. |
| Frozen install, formatting, ESLint, TypeScript, actionlint, production build | Passed with Node 24.22.3 and pnpm 11.25.0                                                                              |
| Phase 2 unit and integration                                                 | 117 passed, including 31 Smart Scanner and contextual-analysis tests and 18 provider-contract tests                    |
| Chromium, Firefox, and WebKit                                                | 42 passed, 14 per engine                                                                                               |
| Dependency audit                                                             | Zero advisories reported                                                                                               |

The production preview is available at [OpenShield on loopback](http://127.0.0.1:4275/). The [commit history for this report](https://github.com/mikkermarkus-cell/openshield/commits/main/docs/phase-2-verification.md) identifies the release revision. See the [CI workflow runs](https://github.com/mikkermarkus-cell/openshield/actions/workflows/ci.yml) for its hosted verification status.

## Known limitations and next phase

Automatic classification is heuristic and can misread unusual text formats. The analyzer cannot verify sender identity, reputation, or what a live destination serves. The larger synthetic benchmark still exposes missed suspicious examples. Seek independent evaluation review, expand language and format coverage, and run manual testing with screen readers and physical devices. [Known limitations](limitations.md)
