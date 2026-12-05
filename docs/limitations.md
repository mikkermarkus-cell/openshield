# Known limitations

- The scanner measures covered indicators in supplied text. False positives and false negatives are expected. Legitimate sites use internationalized names, redirect parameters, separate reply domains, and urgent language.
- The URL scanner accepts HTTP(S), valid IP addresses, multi-label hostnames, and localhost. It assumes HTTPS for bare host input. It does not check DNS, registration, public suffixes, TLS, redirects, ownership, or domain reputation.
- Mixed-script matching covers Latin, Cyrillic, and Greek letters as supplied in Unicode host labels. An ASCII Punycode label triggers the general internationalized-domain warning. The app has no full homoglyph analysis or trusted brand list.
- Text detection covers a limited set of English and Estonian patterns. Slang, paraphrases, obfuscation, context, and negation can affect results. Embedded links must begin with HTTP(S) or `www.` and fit the URL and count limits.
- Email analysis reads a simple header block and body. It does not authenticate SMTP senders or parse MIME, DKIM, SPF, DMARC, attachments, images, or signed messages.
- Production browser verification uses Chromium. Automated accessibility findings cover the rules exercised by axe, and keyboard checks cover the flows in the browser suite.
