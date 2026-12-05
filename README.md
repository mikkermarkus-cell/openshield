# OpenShield

OpenShield v0.3.0 is a free, open-source toolkit for spotting phishing and scam indicators in URLs, messages, and pasted email text. The React app runs its deterministic TypeScript rules in your browser. It requires no account, API key, or subscription.

- **Smart Scanner** is on the homepage. Paste a URL, SMS, message, or email to choose an analyzer automatically, or select a mode yourself. Results explain the inferred input type, evidence, and protective actions. The copy button produces a summary without pasted text or destinations.
- **URL Scanner** shows the parsed hostname and explains structural observations and warning signs such as internationalized names, user information before the hostname, unusual IP notation, possible redirects, and defanged addresses.
- **Message Scanner** highlights common scam tactics and checks embedded links as text, and compares visible and actual hostnames in supported link formats.
- **Email Analyzer** checks the subject and body and shows which parts were available to inspect, and can compare simple `From` and `Reply-To` addresses.
- **Online Safety Guide** covers independent verification and what to do after clicking or sharing information.

The app supports English and Estonian and has light and dark themes. It does not open submitted links or transmit or persist scan text. The scanners assess pasted text. They cannot verify a live site’s reputation or authenticate an email sender. Heuristic results can miss scams or flag legitimate content. Verify sensitive requests independently.

## Install and develop

Use Node.js 22.13+ on the Node 22 line or Node.js 24 LTS, and pnpm 11.25.0. With Corepack installed, run `corepack enable pnpm` to use the version pinned in `package.json`.

```sh
git clone https://github.com/mikkermarkus-cell/openshield.git
cd openshield
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL Vite prints. The development server updates the web app and workspace libraries as source files change.

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install --with-deps chromium firefox webkit
pnpm test:e2e
pnpm evaluate
node evaluation/run.mjs --suite expanded
```

The browser suite serves the production build in Chromium, Firefox, and WebKit. On Windows, install the Playwright browsers without `--with-deps`. Set `OPENSHIELD_CHROMIUM_PATH` to use an existing compatible Chromium binary. Run `pnpm preview` to inspect the production build in `apps/web/dist`.

## Repository map

| Path              | Purpose                                                                        |
| ----------------- | ------------------------------------------------------------------------------ |
| `apps/web`        | Browser UI, localization, and static build                                     |
| `packages/core`   | Smart Scanner and specialized URL, message, and email analysis                 |
| `packages/rules`  | Signal weights and bilingual explanations and actions                          |
| `packages/shared` | Result contracts and input limits                                              |
| `tests`           | Unit, integration, and Chromium, Firefox, and WebKit browser tests             |
| `evaluation`      | Synthetic benchmark fixtures and runner                                        |
| `docs`            | Architecture, library API, privacy, threat model, deployment, and verification |

- [Architecture](docs/architecture.md) and [library usage](docs/core-api.md)
- [Privacy](docs/privacy.md), [threat model](docs/threat-model.md), and [limitations](docs/limitations.md)
- [Static deployment](docs/deployment.md), [v0.3.0 verification](docs/phase-2-verification.md), and [v0.2.0 verification](docs/verification.md)
- [Synthetic evaluation](docs/evaluation.md) and [optional provider contracts](docs/threat-intelligence.md)
- [Contributing](CONTRIBUTING.md), [security reporting](SECURITY.md), and [roadmap](ROADMAP.md)

Licensed under the [Apache License 2.0](LICENSE).
