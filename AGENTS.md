# Working on OpenShield

- Use strict TypeScript and preserve the public result contract in `packages/shared`. Add rule definitions, translations, and protective actions in `packages/rules` and scanner logic in `packages/core`. Keep validation, detection, evidence, and scoring distinct. Keep evidence limited to source categories and never copy matched text into it.
- Treat scan input as untrusted text. Keep it in memory. Never visit, resolve, fetch, execute, persist, or log submitted data. Avoid adding telemetry, remote assets, or accounts to the web app.
- Use only harmless synthetic fixtures. Prefer reserved example domains, `.test`, `.invalid`, and documentation IP ranges.
- Keep English and Estonian UI, explanations, and recommended actions aligned. Results describe heuristics and require no claim of safety or malice.
- Run the checks in the README, including the three Playwright browser projects and synthetic evaluation when detection changes. Optional provider contracts must stay disconnected from the local scanners. Keep the existing Apache 2.0 license. Obtain explicit approval before public deployment or package publication.
