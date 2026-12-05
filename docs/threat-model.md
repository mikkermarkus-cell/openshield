# Threat model

## Assets and trust boundaries

Typed or pasted input may contain names, sender details, secrets, or tracking URLs. It enters the browser as untrusted text and stays in the scanner component and local analysis call. The page renders only controlled rule copy, evidence-section labels, and a normalized hostname for direct URL scans as inert text. The app trusts the browser, deployed static assets, and its build dependencies.

| Threat                                                      | Design control                                                                                                                                                |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Submitted URLs triggering visits, DNS lookups, or redirects | The engine invokes the URL parser only. It constructs no link elements, remote assets, or network requests from input.                                        |
| Email markup executing scripts or loading pixels            | Input remains in text controls. The app does not render submitted HTML or open attachments.                                                                   |
| Leakage via forms, analytics, or browser storage            | The production CSP disables form submissions and script connections. App state keeps scan data in memory and stores only theme and language settings.         |
| Navigation disclosing scan content                          | Routes use fixed fragment values. The site sets a no-referrer policy and avoids query strings based on input.                                                 |
| A copied report disclosing pasted content                   | The summary contains localized labels, recommendations, and limitations. Original text, destinations, and parsed hostnames stay out of the clipboard summary. |
| Oversized or repeated input increasing work                 | Per-mode input bounds, bounded lexical patterns, and a distinct link cap limit the scanner’s analysis.                                                        |
| False confidence in a score                                 | Results explain the indicators and always recommend independent verification.                                                                                 |
| Altered deployment or injected same-origin code             | Use a trusted build, HTTPS, and hosting access controls. Validate the served files and headers before distribution.                                           |

Detection gaps, browser extensions, browser or OS telemetry, clipboard history, compromised hosting, and adversarial browser state are outside the scanner’s control. The optional provider contracts have no network wiring. Any future service needs a separate review of public-scope validation, consent, shared state, and retention. A host should serve stronger site-wide protections through HTTP headers, including the CSP framing directive described in the deployment guide. [Deployment](deployment.md)
