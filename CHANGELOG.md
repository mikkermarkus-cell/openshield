# Changelog

## 0.3.0

- Added the Smart Scanner as the homepage entry point, with automatic input routing and manual URL, message, and email modes.
- Shared accessible forms and results across scanners. Added localized guidance, expandable evidence details, and a clipboard summary that omits submitted content.
- Treats internationalized names, deeply nested domains, account wording, and routine HTML formatting as context when they appear alone. Added context for optional gift-card purchases.
- Expanded synthetic evaluation, kept the historical set, and added Smart Scanner privacy, accessibility, and browser regressions.
- Extended future provider contracts with cancellation and timeout outcomes. Scans continue to run locally.

## 0.2.0

- Added common defanged address forms, unusual hostname formatting, and hostname mismatch in simple HTML and Markdown links.
- Expanded bilingual rules for identity requests, account access, parcel issues, and authority-based payment requests.
- Added finding severity, categories, evidence sources, email field coverage, and an insufficient-information outcome. Kept legacy scan entry points and heuristic weights.
- Expanded browser verification to Chromium, Firefox, and WebKit and added a reproducible synthetic benchmark.
- Added optional hostname lookup contracts with a local consent gate, with no live provider integration.
- Fixed handling of folded duplicate email headers and updated the test runner to a patched Vitest release.

## 0.1.0

- Added local, deterministic analysis for URLs, messages, and pasted email text.
- Added bilingual risk explanations, independent-verification guidance, and an online safety guide.
- Added English and Estonian navigation, light and dark themes, and responsive scanners.
- Added pnpm workspaces, quality checks, Chromium accessibility and privacy tests, GitHub CI, and static hosting documentation.
