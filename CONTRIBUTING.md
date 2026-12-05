# Contributing to OpenShield

Use the setup instructions in the [README](README.md). Open an issue for proposed rule or product changes that need discussion. Include the affected version, what you expected, and a synthetic example with reserved names such as `example.test` or `example.invalid`.

When changing a rule, explain what it matches and how often a legitimate input could trigger it. Add synthetic positive, negative, and malformed cases as appropriate. For user-facing changes, update English and Estonian copy together. Keep input in memory and render it as text. Use the existing rule IDs and result contract where possible.

Before opening a pull request, run formatting, lint, type checks, Vitest, the production build, and the Chromium suite as shown in the README. Include browser and viewport details for UI issues. Follow the [Code of Conduct](CODE_OF_CONDUCT.md).

Use the [security policy](SECURITY.md) for vulnerabilities. Keep real messages, credentials, personal information, and active suspicious links out of issues, changes, and test fixtures.
