# Core library usage

Run `pnpm build:lib` to generate ESM and declaration files for the three library packages. Add the packages as workspace dependencies in a consumer in this repository. For example, declare `"@openshield/core": "workspace:*"` in your package manifest. The libraries are currently distributed through this source repository.

```ts
import { analyzeEmail, analyzeMessage, analyzeUrl } from '@openshield/core';

const result = analyzeUrl('http://example.test@review.invalid/verify-account');

if (result.status === 'assessed') {
  console.log(result.risk); // high
  console.log(result.url?.hostname); // review.invalid
  console.log(result.findings.map(({ id }) => id));
} else {
  console.log(result.error);
}

analyzeMessage('Final warning: Your account will be suspended.');
analyzeEmail('From: a@example.test\nReply-To: b@example.invalid\n\nSee the note.');
```

Each function takes a string and returns an `Assessment` discriminated by `status`.

| Status              | Fields                                                                                 |
| ------------------- | -------------------------------------------------------------------------------------- |
| `invalid`           | Input kind and one error ID                                                            |
| `assessed`          | Kind, risk, score, findings, action IDs, embedded-link count and limit flag            |
| `assessed` for URLs | Also includes parsed hostname, hostname kind, protocol, and whether HTTPS was inferred |

For bilingual UI copy, depend on `@openshield/rules` and look up each finding by ID in `findings`. Its `title` and `explanation` properties have `en` and `et` keys. The `actions` map uses the same language keys. Render selected fields as text. URL results expose a parsed hostname that may itself contain sensitive information, so handle results as private.

Input limits in UTF-16 code units are 4,096 for URLs, 20,000 for messages, and 30,000 for email. Text scans inspect up to 12 distinct parseable embedded HTTP(S) or `www.` links. Callers retain control of the original strings. The engine does not make requests or keep input after its call returns.
