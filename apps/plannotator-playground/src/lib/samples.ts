export interface SamplePlan {
  id: string
  name: string
  markdown: string
}

export const SAMPLE_PLANS: SamplePlan[] = [
  {
    id: "dark-mode",
    name: "Dark mode",
    markdown: `# Add dark mode to the settings page

## Context

The app currently ships a single light theme. Users have asked for a dark
mode toggle in settings, persisted per device.

## Approach

Use CSS custom properties with a \`data-theme\` attribute on \`<html>\`, toggled
from a new settings row and persisted to localStorage.

## Steps

1. Create \`src/theme/tokens.css\` defining light and dark values for the 12
   existing color variables.
2. Add a \`ThemeProvider\` in \`src/theme/ThemeProvider.tsx\` that reads
   localStorage, falls back to \`prefers-color-scheme\`, and sets
   \`data-theme\` on the root element.
3. Add a three-state toggle (System / Light / Dark) to
   \`src/pages/Settings.tsx\` under a new "Appearance" section.
4. Migrate hardcoded hex colors in \`Button\`, \`Card\`, and \`Navbar\` to the
   token variables.
5. Add a Playwright test that toggles the theme and asserts the computed
   background color changes.

## Risks

- Charts use a third-party library with its own palette; out of scope for
  this pass, tracked as a follow-up.
- Marketing pages are server-rendered and may flash the wrong theme; we will
  inline a small bootstrap script in \`index.html\` to set the attribute
  before first paint.

## Out of scope

- Per-workspace theme sync across devices.
- High-contrast accessibility theme (needs design input).
`,
  },
  {
    id: "rate-limiter",
    name: "Rate limiter",
    markdown: `# Add rate limiting to the public API

## Context

The \`/api/v1/*\` endpoints have no rate limiting. A single client recently
saturated the search endpoint and degraded latency for everyone.

## Design

Token-bucket limiter keyed by API key (fall back to client IP for anonymous
traffic), enforced in the existing Express middleware chain, with counters
stored in Redis so limits hold across the 3 app replicas.

## Steps

1. Add \`rate-limiter-flexible\` and a Redis-backed limiter instance in
   \`src/middleware/rateLimit.ts\`.
2. Default policy: 100 requests/minute per API key, 20/minute per IP for
   anonymous requests.
3. Per-route overrides via a \`limits\` map: \`search\` gets 30/minute,
   \`export\` gets 5/minute.
4. On rejection return \`429\` with \`Retry-After\` and a JSON body
   \`{ "error": "rate_limited" }\`.
5. Emit a \`rate_limit.rejected\` metric with route and key-type tags.
6. Add integration tests with a fake Redis using \`ioredis-mock\`.

## Rollout

- Ship in shadow mode first: log would-be rejections for 48 hours without
  enforcing.
- Review the logs, adjust limits, then flip \`RATE_LIMIT_ENFORCE=1\`.

## Open questions

- Should enterprise keys get a higher default, or a per-contract override
  table in Postgres?
`,
  },
  {
    id: "flaky-tests",
    name: "Flaky tests",
    markdown: `# Stabilize the flaky checkout E2E suite

## Context

\`checkout.spec.ts\` fails on roughly 1 in 6 CI runs. The failures cluster in
three tests that race against the cart service and a payment iframe.

## Diagnosis

- \`adds item then pays\` polls the cart badge with a 500ms timeout — too
  tight when the cart service cold-starts.
- \`applies discount code\` clicks the submit button before the iframe
  finishes loading; the click lands on an overlay.
- \`shows receipt\` asserts on a timestamp string formatted with the local
  timezone of the CI runner.

## Steps

1. Replace all \`waitForTimeout\` calls with event-based waits
   (\`waitForResponse\` on the cart API, \`frameLocator\` ready-state for the
   payment iframe).
2. Freeze time in the receipt test with \`page.clock.setFixedTime\` and
   assert on an ISO timestamp.
3. Add a \`test.describe.configure({ retries: 0 })\` block so the suite can
   no longer hide flakes behind retries.
4. Run the suite 50 times in a loop on CI (manual workflow dispatch) and
   require 50/50 green before merging.

## Follow-ups

- Delete the retry crutch from \`playwright.config.ts\` once the suite is
  proven stable for two weeks.
`,
  },
]
