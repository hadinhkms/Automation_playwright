# HAR Stand-In Mock Pattern (`har-standin-server.ts`)

> Reference for `qa-api-testing` (adopted from `storytold/craft-anything` `web_standin_*`).

## 1. Purpose
Isolate UI and API integration suites from flaky staging environments by replaying recorded HAR traffic on a local loopback server (`127.0.0.1:0`) and asserting what the client actually sent.

## 2. Mandatory Safety & Boundary Rules
1. **Loopback only:** Bind exclusively to `127.0.0.1` with ephemeral port `0` so parallel Playwright workers never collide on ports.
2. **Automatic secret redaction:** Strip `authorization`, `cookie`, `set-cookie`, and `x-api-key` headers when loading an unredacted HAR and never log raw secrets in `recordedRequests()`.
3. **Fail-loud parsing:** Strip leading UTF-8 BOM if present, reject malformed JSON or missing `log.entries` with an explicit error, and record unmatched routes as HTTP `404` inside `unmatchedRequests()`.
4. **Guaranteed teardown:** Always call `await standin.close()` inside `try / finally` or a Playwright fixture teardown.
