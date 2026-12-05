# Architecture

The browser accepts one URL, message, or email at a time. Submission calls a synchronous core function with a string in memory. The browser maps rule IDs, actions, and evidence sources to English or Estonian and renders the result as text.

| Package              | Responsibility                                                                                                  |
| -------------------- | --------------------------------------------------------------------------------------------------------------- |
| `@openshield/shared` | Public result contracts, input bounds, and optional lookup contracts                                            |
| `@openshield/rules`  | Stable IDs, categories, severities, weights, localized explanations, and protective actions                     |
| `@openshield/core`   | Input validation and text normalization, URL and email parsing, detection, evidence aggregation, and assessment |
| `@openshield/web`    | Scanner forms, accessible focus and feedback, presentation, localization, and browser preferences               |

Core validates the original input length before parsing. It normalizes a bounded copy for lexical checks, keeps raw text available for syntactic checks, and records the kind of evidence that triggered each finding. A finding contributes its rule weight once even when several sections contain evidence. Evidence labels can identify a subject, body, header block, or embedded link. They contain no matched excerpts.

Core keeps the legacy `risk` and `score` values. The multiple-warning outcome requires a score of at least six and at least one moderate or strong finding. Other positive scores yield suspicious indicators. An email without a usable body can still show subject or header findings. With no findings it is marked insufficient. A complete assessment with zero indicators has a no-indicators outcome. A zero-indicator result with insufficient usable content or truncated link coverage has an insufficient-information outcome. Invalid input returns the existing structured error. Weights represent heuristics and have no probability interpretation.

Vite resolves source inside the workspace. Node consumers resolve compiled JavaScript. The browser uses hash routes and relative static assets. Navigation unmounts the scanner and releases its app state. The production Content Security Policy limits resource loading and blocks network connections and form submissions. The development server uses its ordinary hot-reload transport.

The browser and core have no provider integration. The [optional provider contracts](threat-intelligence.md) define a future, independently reviewed hostname-only path for external reputation lookups.
