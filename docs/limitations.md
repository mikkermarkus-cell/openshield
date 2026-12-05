# Known limitations

- OpenShield finds covered patterns in supplied text. Legitimate sites use internationalized hostnames, redirect parameters, separate reply domains, and urgent language. Phrase and format coverage is limited.
- URL analysis accepts HTTP(S), valid IP addresses, multi-label hostnames, and localhost. It assumes HTTPS for bare hostnames and handles common hxxp, hxxps, [:], and [.] forms. It performs no DNS, registration, public-suffix, TLS, redirect, ownership, or reputation checks.
- Mixed-script matching covers Latin, Cyrillic, and Greek characters supplied in a Unicode label. ASCII Punycode triggers the broader internationalized-domain observation, which can accompany other warnings. Full confusable matching and a brand registry are outside current coverage.
- Smart Scanner classification uses visible formatting cues. Short messages, dotted filenames, unfamiliar headers, and malformed addresses can be ambiguous or routed to an unintended analyzer. Manual modes are available for those cases.
- The scanner checks up to 12 distinct parseable embedded links. It recognizes common HTTP(S), www., and defanged forms and compares literal hostnames in simple HTML links with quoted attributes and basic Markdown links. Nested markup, encoded HTML text, sophisticated Markdown, and linked images can require a different parser.
- Email analysis recognizes a simple textual header block, subject, and body. It can compare unambiguous single From and Reply-To fields. Pasted headers can be forged. OpenShield cannot authenticate identities, process MIME, validate DKIM/SPF/DMARC, or inspect attachments.
- Text heuristics cover a limited set of English and Estonian wording. Translations are complete for the app, while rule coverage varies by language, context, and phrase.
- Browser tests cover the Playwright builds of Chromium, Firefox, and WebKit. Automated accessibility checks cover the tested flows and axe rules. Manual assistive-technology coverage remains future work.
- The [synthetic benchmark](evaluation.md) measures both versions on the same fixtures, including a broader set of synthetic cases. Field performance remains unknown.
