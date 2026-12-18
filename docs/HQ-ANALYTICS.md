# Flurzi HQ analytics handoff

The dashboard lives at `/dashboard`. Bookmark this unlisted staff route. The public navigation and sitemap omit it. Product cards link to the public products, documented app stores and available admin or workspace entry points.

## Staff access

Set a unique password of 16–256 characters in a password manager. In Bash, run the following locally. Store both output values as encrypted server environment variables for the intended deployment and redeploy. Use separate secrets for preview and production.

```bash
read -rs -p 'HQ password ' hq_password
printf '%s' "$hq_password" | node scripts/hq-access.mjs
unset hq_password
```

While both secrets are absent, the temporary demo password opens synthetic reports in memory only. Reloading ends the demo. This grants no staff cookie or API access. Setting either variable disables the demo login. Set both before connecting live providers and remove the temporary demo verifier during that handoff. Passwords are checked with scrypt. The signed HTTPS-only cookie expires after 30 minutes. Signing out clears that browser's cookie. Rotate the session key to invalidate every session. The built-in limit of five attempts per minute is shared per running process. Before connecting production data, configure distributed rate limiting on POST /dashboard and use individual staff identities with MFA and revocable sessions for multi-user access.

## Reading the reports

The optional trends object accepts sessions, newRegistrations and organicVisits arrays of nonnegative integer counts, oldest first. Send 24 hourly intervals for day, 7 daily intervals for week and 30 daily intervals for month. Each series should sum to the corresponding period total. Omit incomplete series. The chart compares relative intervals ending at each product cutoff. Registration changes are ranked by absolute count difference. Visitors can overlap across products. Choose a product and expand any metric to see its definition. The optional previous object uses the same keys as metrics for the preceding equal-length window. Changes for counts are relative percentages, while changes for rates use percentage points. Session attribution drives countries and traffic shares. Use comparable store coverage for net installs and the same search property for impressions and clicks. The sample switch is available only with an unconnected endpoint. All sample values are synthetic.

## Data endpoint

The staff page calls `GET /api/hq/analytics?period=week&platform=all`. The [route](../app/api/hq/analytics/route.ts) checks the signed staff cookie, validates filters and combines up to three independent read-only feeds through [hq-providers.ts](../lib/hq-providers.ts). No database, scheduled import or provider SDK is required. Each product owns its history and aggregation.

### Connect one product

1. Set staff authentication first. In server settings, configure one URL and its matching token from the table. Use the complete HTTPS reporting endpoint, for example `https://example.org/api/internal/analytics/summary`. Keep credentials out of URLs. The local test uses HTTP on 127.0.0.1 outside Vercel.
2. Restart the server or redeploy. HQ appends the selected period and platform, sends an HTTP GET with `Authorization: Bearer <token>` and expects a single product object as JSON. Return the inner object from the example below. Only HQ wraps the objects in a products array. The product ID must match its configuration. Missing breakdowns must be explicit nulls.
3. Sign in as staff and compare the returned metrics against the product for the same cutoff. Add the next pair when ready. Grant only aggregate read access. Make sure labels contain no personal data.

| ID | URL setting | Secret setting |
|---|---|---|
| flurzirush | HQ_FLURZIRUSH_URL | HQ_FLURZIRUSH_TOKEN |
| endnovel | HQ_ENDNOVEL_URL | HQ_ENDNOVEL_TOKEN |
| flurzi360 | HQ_FLURZI360_URL | HQ_FLURZI360_TOKEN |

Requests run concurrently with a six-second timeout each and a 512 KiB limit per body. Redirects are refused. Each result passes the [schema](../lib/hq-analytics.ts) before projection onto approved fields. Missing conversion and organic growth are calculated from valid counts where possible. Explicit nulls remain unknown. Trend totals must match their metric and interval count.

Responses are private and uncached. Anonymous or demo requests receive 401. Invalid or duplicate filters receive 400. No configuration returns 501 for the sample switch. Invalid settings, timeouts and failed responses affect only the corresponding product. Partial success returns 200 with the available reports. When every configured request fails, 502 triggers the dashboard retry state. Logs identify the failing product. Missing filters default to week and all.

### Local backend verification

After `npm ci`, `npm run build` and `npx playwright install chromium`, run `node scripts/check-hq-api.mjs` with port 3194 free. Alternatively set CHROMIUM_PATH to the installed browser. The script launches the built app and temporary local feeds, generates throwaway staff credentials and exercises partial failures, timeouts, filtering, sanitisation, authentication and derived metrics. Simulated source warnings are expected.

- `period` accepts `day`, `week` or `month`. Use the trailing 1, 7 or 30 days ending at the applicable source cutoff in UTC.
- `platform` accepts `all`, `web`, `ios` or `android`. Restrict metrics to the selected platform. Deduplicate where supported. Return a missing value if the source cannot reliably provide a combined unique count.
- Each product supplies its own freshness state and UTC data cutoff (`asOf`). Use `delayed` when figures are available but late and `unavailable` when a product can't report for that filter. Omitted products render as unavailable.
- Omit an unsupported metric or set it to `null`. Return `0` for measured zero. This also applies to metrics that do not apply to the selected platform, such as search metrics on iOS or app installs on the web.
- Send rates and shares as fractions. For example, `0.12` is 12% and `-0.05` is a 5% decline. Order each breakdown by descending share. Use `null` for missing breakdowns and `[]` for measured no activity.
- Define active, engaged, returning and converted users consistently per product. Document the events, denominator and retention cohort in the integration. Compute organic growth against the preceding equivalent period and return `null` when the comparison is undefined.

Example response with partial EndNovel coverage

```json
{
  "products": [
    {
      "id": "endnovel",
      "status": "delayed",
      "asOf": "2026-10-27T00:00:00Z",
      "metrics": {
        "uniqueVisitors": 240,
        "activeUsers": 81,
        "newRegistrations": 0,
        "organicVisits": 46,
        "organicGrowthRate": -0.05,
        "searchClicks": null
      },
      "trafficSources": [{ "label": "Organic search", "share": 0.19 }],
      "countries": null
    }
  ]
}
```

The dashboard requests data when filters change and every five minutes while open. The refresh button retries immediately. A temporary request failure leaves the last successful figures visible with a message. A missing endpoint displays the unconnected state. Product integrations and their reporting schedules are managed upstream.

## HQ Command Center

Each product may return an optional `insights` object matching [the TypeScript schema](../lib/command.ts). Omit unsupported fields. Use the selected platform, period and cutoff for every breakdown.

- `startedSignup` and `activated` count distinct visitors who began sign-up and registered visitors who completed their first meaningful action, respectively. Use nested populations with the same attribution window as visitors and registrations.
- `finance` contains integer GBP pence for period revenue and monthly recurring revenue at cutoff. Count active subscriptions at cutoff, plus additions and cancellations in the period. Attribute a subscription to one product and one billing platform. The overview sums reporting products and labels partial coverage. Accounts count registrations across products, so one person may contribute several accounts.
- `keywords` uses positive integer positions. Compare the same query, market and device for the current rank, previous rank and competing domain. Omit unavailable terms.
- `cohorts` groups new accounts by registration interval. Supply a display label, original group size and four subsequent active counts. Use null for immature periods. Intervals match the selected 1, 7 or 30 days.
- Map labels match the keys in app/dashboard/world.json, derived from public-domain Natural Earth 1:110m Admin 0 countries. Unmapped locations remain selectable in the list.
- In-app alerts recalculate on refresh for delayed sources and declines of at least 5% in registrations, active users or organic visits. The CSV covers the active product tab, platform and reporting period. Rates are fractions, monetary fields are pence and the filename identifies sample exports.
