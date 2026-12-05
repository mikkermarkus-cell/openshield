# Core library usage

Run `pnpm build:lib` to generate ESM and declaration files. Within the source workspace, add `"@openshield/core": "workspace:*"` to the consumer manifest. The libraries are currently distributed through this source repository.

```ts
import { analyzeEmail, analyzeMessage, analyzeUrl } from '@openshield/core';
import { findings } from '@openshield/rules';

const link = analyzeUrl('hxxps://notice[.]example[.]test/');
if (link.status === 'assessed') {
  const explanations = link.findings.map(({ id, severity, evidence }) => ({
    title: findings[id].title.en,
    explanation: findings[id].explanation.en,
    severity,
    evidence,
  }));
  // Render the outcome and explanations as text in your application.
}

const message = analyzeMessage('Please provide your national ID number.');
const email = analyzeEmail(
  'From: office@example.test\nReply-To: service@review.invalid\nSubject: Notice\n\nSee the note.',
);
```

The specialized functions take a string and return an `Assessment` discriminated by `status`.

| Status                | Fields                                                                                                                        |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `invalid`             | `kind` and `error`                                                                                                            |
| `assessed`            | `kind`, `outcome`, legacy `risk` and `score`, ordered `findings`, deduplicated action IDs, embedded-link count and limit flag |
| `assessed` for URLs   | `url` contains the parsed hostname, hostname kind, protocol, and whether HTTPS was inferred                                   |
| `assessed` for emails | `emailCoverage` identifies the sections available for review                                                                  |

Callers can continue reading `risk` and `score`. New callers should use `outcome` to distinguish no indicators, indications, multiple indicators, and insufficient information. Use the invalid-input error to explain what to correct. A single finding includes `id`, `points`, action IDs, `category`, `severity`, and the evidence source labels. Render localized rule titles and explanations from `@openshield/rules` and look up its localized `actions` by ID.

The input bounds are 4,096 UTF-16 code units for URLs, 20,000 for messages, and 30,000 for email. Text scans examine up to 12 distinct parseable links. Parsed hostnames can contain sensitive information. Keep user inputs and results in memory and render them as text. Core never keeps submitted material after it returns, sends requests, or executes pasted content.

An assessed result can also include `observations`. These entries give context without contributing to the score or changing the recommended actions. For example, an internationalized hostname can appear as an observation when it is the only evidence present.

## Smart Scanner

```ts
import { analyzeSmart } from '@openshield/core';

const automatic = analyzeSmart('See the club schedule at https://library.example.test/calendar.');
// automatic.detected is 'mixed'; automatic.assessment.kind is 'message'.
const override = analyzeSmart('Subject: Notice\n\nSee the club schedule.', 'message');
// override.detected is 'email'; override.assessment.kind is 'message'.
```

`analyzeSmart(input, mode = 'auto')` returns the inferred type in `detected`, an explanation key in `reason`, the chosen `mode`, and the specialized analyzer result in `assessment`. The available manual modes are `url`, `message`, and `email`. Render the explanation key from the interface’s own localized strings.

The `detected` type can be `url`, `message`, `email`, `mixed`, or `ambiguous`. Mixed text uses the message analyzer. The automatic route keeps usable findings and returns an insufficient outcome for unclear short input with no warning evidence. Explicit overrides use the selected analyzer’s ordinary result. The reason keys are `standalone-url`, `email-headers`, `embedded-links`, `plain-text`, `insufficient-shape`, and `input-limit`.

Automatic mode checks the 30,000-code-unit upper bound before inference, then applies the inferred analyzer’s bound. Manual mode checks the selected analyzer’s bound before inspecting the input.

Separate, optional provider data contracts are documented in [Threat-intelligence design](threat-intelligence.md).
