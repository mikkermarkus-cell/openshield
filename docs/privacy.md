# Privacy

OpenShield starts with ordinary requests for static files. It has no application backend, third-party scripts, remote fonts, analytics, tracking pixels, cookies, or accounts. Source and documentation links open only when the user follows them.

Scan content does not go into request URLs, headers, forms, logs, or any of the browser storage APIs. The application stores only `openshield.language` and `openshield.theme` in local storage. The form disables autocomplete and spellchecking. Browser extensions, keyboard software, clipboard managers, browser sync, and device-level logging may handle pasted text independently of the app.

Input and result state is released by clearing the form or leaving the tool. A tab restore or browser snapshot can behave differently depending on browser settings. This behavior is separate from application persistence.

A host may keep ordinary HTTP access logs for pages and assets. The browser tests intercept requests during scans, verify the production CSP, and inspect cookies and storage APIs. These checks cover app behavior in the tested browser. [Threat model](threat-model.md)
