# Flurzi HQ website and HQ Command Center

Developer handoff for the public Next.js site and the password-protected analytics frontend with its reporting backend. This release adds [reporting API 52c2cf6](https://github.com/Whitekid123/flurziwebsite/commit/52c2cf6) to [production revision 5e44998](https://github.com/Whitekid123/flurziwebsite/commit/5e449986ea0480aa68ba048952e90be8d95fa3d8). The project root is the directory containing this README and package.json. This distribution omits historical redesign copies, static mockups, generated reports and dependencies.

## Run locally

Use Node.js 24 and npm 11. From the extracted directory run these commands.

```sh
npm ci
npm run dev
```

Open http://localhost:3000/ for the public site or http://localhost:3000/dashboard for the Command Center. Obtain the demo password separately from the project owner. For a local staff password, follow [staff setup](docs/HQ-ANALYTICS.md). To check the production build, stop the development server, run `npm run build` and then `npm start`. A Node runtime is required for server actions, cookies and API handlers.

## What to connect first

1. Configure staff authentication on a staging deployment. The temporary demo renders synthetic data in the browser. Use separate staff identities, revocable sessions and MFA before introducing real business data. Keep provider secrets server-side.
2. Run `node scripts/check-hq-api.mjs` after building and installing Playwright Chromium. The [analytics route](app/api/hq/analytics/route.ts) is ready for individual product feeds. Set one URL and token pair from .env.example in the server environment. Restart and verify coverage before enabling other feeds.
3. Match the [contract and metric definitions](docs/HQ-ANALYTICS.md) to each product's events. Confirm users, sessions and revenue against source totals for the same period, platform and cutoff. Verify missing fields, real zeros, delayed reports and session expiry. Supply the store, analytics, search and billing data through the aggregator.
4. Review [operations](docs/OPERATIONS.md) for contact delivery, optional analytics, search visibility, podcast refresh and CMS settings. Copy .env.example to .env.local for local settings. Set deployment variables separately in Vercel. Redeploy when changing build-time public variables.
5. Follow [verification notes](docs/VERIFICATION.md) before release. Use a branch from the current main branch for ongoing changes. Production deploys from main. Revert a faulty change through Git or promote the previous known-good deployment in Vercel.

## Code map

| Area | Entry points |
|---|---|
| Public website | app/page.tsx, app/layout.tsx, components/, public/ |
| Product and legal content | lib/site-content.ts, lib/legal-content.json, content/ |
| News and podcast | [Editorial guide](docs/NEWSROOM.md), lib/podcast/, .github/workflows/ |
| Contact | app/api/contact/route.ts, lib/contact-config.ts |
| Dashboard access | app/dashboard/page.tsx, app/dashboard/DemoLogin.tsx, lib/hq-session.ts |
| Reports, charts and export | app/dashboard/AnalyticsDashboard.tsx, Performance.tsx and Command.tsx in the same folder |
| Validation and fixtures | lib/hq-analytics.ts, lib/command.ts, app/dashboard/sample.ts |

The three product applications and their databases are maintained separately. The ZIP includes the integration points and sample reports for FlurziRush, EndNovel and Flurzi360.
