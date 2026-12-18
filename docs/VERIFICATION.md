# Handoff verification

## Scope and results

The website baseline is main at 5e44998. Release 52c2cf6 adds the reporting backend. The public site checks below cover the baseline. The production build and local reporting tests passed on 52c2cf6. The distribution adds setup and verification guidance and portable checks. All checks below used the production build or the live site.

| Check | Result |
|---|---|
| Clean npm install, Next.js production build and TypeScript | Passed with Node 24 and npm 11 |
| Live search-health script | 27 sitemap URLs passed response and metadata checks |
| Extracted site in Chromium | 27 routes at 390 and 1440 px, no page errors, observed local HTTP failures, broken loaded images or horizontal overflow. Internal page targets matched the sitemap. |
| Podcast | Two feed episodes matched the production catalogue, episode schema and sitemap. Chromium playback passed at 390 and 1440 px using the original verification script. |
| Contact handler | Mock test passed for invalid origin, failed challenge and simulated delivery. Real mail delivery and a live Turnstile interaction are pending. |
| Live Command Center demo | Login, CSV contents, map selection, SEO filter, product navigation, trend control, sign-out and anonymous API denial passed |
| Extracted Command Center | Both demo and temporary local staff configurations passed password rejection, valid login, all 12 period/platform combinations, five insight panels at four widths, CSV download and sign-out |
| Private endpoint | Anonymous and demo requests returned 401. Signed-in local staff received the expected 501 when no feeds were configured. Three local reporting endpoints exercised full, partial, mismatched, unavailable and timed-out responses. |

## Reproduce

Start the production build locally as described in the README. In another terminal use the following commands at the project root. Use a current Chromium installation via CHROMIUM_PATH or install Playwright Chromium with the command below. The podcast playback check requires working access to the audio host.

```sh
npx playwright install chromium
npm run shots -- http://127.0.0.1:3000
npm run test:podcast -- http://127.0.0.1:3000
node scripts/check-contact.mjs
```

For the local dashboard check in Bash, use the demo or local staff password for the current server configuration. The staff test expects 501 with all product URLs and tokens unset. For configured local test feeds use node scripts/check-hq-api.mjs instead.

```bash
read -rs -p 'Local test password ' HQ_TEST_PASSWORD
export HQ_TEST_PASSWORD
node scripts/verify-hq.mjs http://127.0.0.1:3000
unset HQ_TEST_PASSWORD
```

These commands check the deployed website and its feed.

```sh
node scripts/search-health.mjs
node scripts/check-podcast-sync.mjs
```

## Release boundaries

The sample CSV and all dashboard examples contain fictional values. Real product ingestion, cross-platform deduplication, store coverage, billing reconciliation and Google property access still require backend verification. The alerts run in the open dashboard. Staff login currently uses a shared password with a per-process attempt limit. Replace it with individual staff access before production analytics. The checks used Chromium emulation. Physical devices, Safari, Firefox, load testing and an independent security assessment remain outside this verification.
