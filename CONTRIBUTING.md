# Contributing to OpenShield

Use the setup instructions in the [README](README.md). Open an issue for proposed rule or product changes that need discussion. Include the affected version, what you expected, and a synthetic example with reserved names such as `example.test` or `example.invalid`.

When changing a rule, explain what it matches and how often a legitimate input could trigger it. Add synthetic positive, negative, and malformed cases as appropriate. Start with a regression test that fails at the public scanner entry point. Give each rule a stable ID, category, weight, paired translations, protective action, and evidence source. Keep development cases in `tests` and record separately built benchmark cases in `evaluation`. For user-facing changes, update English and Estonian copy together. Keep input in memory and render it as text. Use the existing rule IDs and result contract where possible.

Before opening a pull request, run formatting, lint, type checks, Vitest, the production build, and the Chromium, Firefox, and WebKit suites as shown in the README. Run `pnpm evaluate` to check the shared benchmark when you change detection. Include browser and viewport details for UI issues. Follow the [Code of Conduct](CODE_OF_CONDUCT.md).

Use the [security policy](SECURITY.md) for vulnerabilities. Keep real messages, credentials, personal information, and active suspicious links out of issues, changes, and test fixtures.
