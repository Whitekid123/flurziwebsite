# Flurzi HQ analytics handoff

The dashboard lives at `/dashboard`. The HQ menu and footer both link to it. Product cards link to the public products, documented app stores and available admin or workspace entry points.

## Data endpoint

Implement an authenticated, same-origin `GET /api/hq/analytics?period=week&platform=all`. The frontend contract and metric keys are in [lib/hq-analytics.ts](../lib/hq-analytics.ts). Enforce the HQ analytics role on every request, including direct API calls. Return `401` for a missing session and `403` for insufficient access. Use `Cache-Control: private, no-store`. Keep product credentials and provider calls on the server and return aggregate figures only. Add any full-page sign-in gate through HQ's authentication when it is available.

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
