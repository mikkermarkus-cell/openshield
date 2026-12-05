# Optional threat intelligence

OpenShield v0.3.0 ships a local request builder and TypeScript contracts in `@openshield/shared`. Smart Scanner and the specialized scanners work offline and make no provider calls. No backend route, live provider, credentials, or persistent cache ships with this version.

## Contract

`createThreatLookupRequest(hostname, consent)` returns a typed request only after explicit consent and syntactic validation. It accepts a bare ASCII domain, including IDNA A-labels. It folds case and removes a single terminal DNS dot. Full URLs, email addresses, paths, query strings, ports, IP address forms, and common local namespaces are rejected without echoing the input. Syntax validation cannot establish that a domain is public. Tests exercise the contract with reserved domains and a local provider double.

The request carries only `version: 1` and the canonical `hostname`. A `ThreatIntelligenceProvider` declares whether its adapter is available, disabled, or unconfigured. Its `lookup` method returns one of these outcomes:

| Outcome        | Meaning                                                                  |
| -------------- | ------------------------------------------------------------------------ |
| `match`        | Provider data matched the hostname at the recorded check time.           |
| `no-match`     | The provider returned no match. The domain can still be unsafe.          |
| `unavailable`  | The adapter is disabled or unconfigured, or the hostname is unsupported. |
| `rate-limited` | A new attempt may be made after the indicated delay, in seconds.         |
| `cancelled`    | Caller cancellation ended the operation before a result was available.   |
| `error`        | A timeout, invalid response, or provider failure prevented a result.     |

Match and no-match responses include check and expiration times as epoch milliseconds. User interfaces should label a future provider result separately from local findings. Predictable failures should use typed outcomes. Provider exception text and raw responses should stay outside the public contract and logs.

`lookup(request, signal?)` accepts an optional cooperative `AbortSignal` separately from the request payload. A future adapter should check for an already-aborted signal before starting work, then propagate cancellation to the underlying operation where supported. Caller cancellation returns `{ status: 'cancelled' }`. A deadline, including an abort with a standard `TimeoutError` reason, returns `{ status: 'error', reason: 'timeout' }`. Adapters should discard late results and release timer and listener resources after settling. The contract does not impose a deadline or cancel work itself. Deterministic local doubles demonstrate both outcomes for signals aborted before and during a call.

## Requirements for a future service

- Require a separate, user-initiated lookup after showing the exact hostname and naming the receiving service. A local scan or pasted text grants no consent. Hostnames can contain sensitive or unique labels. Disclose that privacy boundary before transmission.
- Place a future route under `POST /api/v1/threat-lookup`. Accept an exact, small, versioned JSON object and validate it at the server as untrusted input. Reject unknown keys, incompatible versions, malformed hostnames, special-use or private names, and domains outside the service’s documented scope. The v1 adapter must not accept complete URLs, email addresses, headers, messages, credentials, or page contents.
- Use a configured allowlist of provider API endpoints. Treat the hostname as data for a lookup. The service must not visit or fetch the submitted destination. Keep provider credentials server-side. Enforce a timeout and validate the shape and freshness of provider results before serving them.
- Enforce per-client and service-wide limits before provider calls, including a bounded number of concurrent requests. Return HTTP 429 with `Retry-After` on rate limiting. Clients should leave local results available and wait for a new explicit action before retrying.
- If caching is justified, use a bounded, short-lived memory cache keyed by API version, hostname, and provider. Cap entries at the verified upstream expiration, avoid caching failures, and discard expired entries. Individual integrations must document actual cache bounds and expiration policy before release.
- Avoid storing or logging requests, hostnames, full provider payloads, and identifiers that can reconstruct lookup history. Any temporary rate-limit state needs a defined expiration and must omit lookup contents. Verify provider-side retention and disclose it before enabling an integration.
- Version incompatible changes with a new API path and payload version. Map service failures to the typed contract and keep the local scanner usable during outages.

## Integration boundaries

OpenShield Core remains a deterministic local analyzer. The web application, a future browser extension, CLI, or developer SDK can all use Core without a provider. Those clients could independently offer a clearly disclosed lookup action using Shared to prepare the request. The optional API would own admission controls, validation and provider selection, then call a provider adapter. Extension and CLI implementations must never infer consent from browsing, clipboard contents, or ordinary command execution. A future adapter that cannot fit the hostname-only privacy model requires a separate design.
