# Architecture

The browser accepts one URL, message, or email at a time. Submission calls a synchronous core function with a string in memory. Core returns a structured assessment. The browser maps rule and action IDs to its selected language and renders output as text. Navigating away from a scanner unmounts its form and discards the result from app state.

```text
@openshield/web ──→ @openshield/core ──→ @openshield/rules
       │                    │                     │
       └────────────────────┴─────────────────────┴──→ @openshield/shared
```

- **Shared** owns result contracts, input lengths, and the embedded URL limit.
- **Rules** supplies lexical patterns, URL indicator definitions, localized findings, and protective actions.
- **Core** validates input, parses syntax using the standard URL implementation, applies rules, and deduplicates results. Its runtime dependencies are the two workspace libraries.
- **Web** owns route and form state, keyboard behavior, theming, and localization. Vite resolves workspace source while Node consumers resolve compiled JavaScript. The app uses hash routes and relative static assets.

A finding contributes its weight once per assessment, regardless of how often the rule matched. Results sort findings by weight and retain detection order for ties. A score of zero is low, one to five is caution, and six or more is high. The score is a rule sum, with no statistical interpretation. Every valid assessment includes independent verification advice, including results with zero findings.

The browser bundle includes the full rule set and all UI translations. The production Content Security Policy (CSP) limits asset loading to the site origin and blocks programmatic network connections and form submissions. The development server supports Hot Module Replacement and uses the production policy only for builds.
