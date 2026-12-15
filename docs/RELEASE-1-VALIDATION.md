# Corporate platform release 1 validation

Measured against the production build on a local Next.js server, 15 December 2026, using Lighthouse 13.8 mobile simulation and the Cloud Chromium browser. Browser certificate trust was adjusted for the Cloud proxy. Scores describe this environment and are not production field measurements.

| Page | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Podcast directory | 91 | 100 | 100 | 100 |
| Homepage | 59 | 100 | 100 | 100 |

The podcast template meets the requested automated targets in this run. The homepage performance target remains open. Initial homepage performance measured 49. Deferring mobile WebGL activation until tap and correcting accessibility issues produced 59/100/100/100. Further work is required on JavaScript, render work, CSS and hero loading. Do not present the whole website as meeting the director’s performance targets.

## Checks completed

- Next.js 16.4.6 production build and TypeScript checks passed.
- Upgraded from Next.js 16.4.0 following a critical dependency advisory. npm audit reports zero known dependency vulnerabilities at the time of this release. This is not a complete security assessment.
- RSS fixture parsing, malformed XML rejection, external entity/DOCTYPE rejection and unsafe audio scheme rejection passed.
- Two native podcast audio streams played successfully in Chromium, at 390px and 1440px viewport widths.
- Homepage, About, podcast directory and both episode pages returned 200, contained one H1, supplied canonical metadata and had no horizontal overflow at those widths.
- PodcastEpisode JSON-LD was present on each episode page.
- Mobile logo tap starts the deferred 3D effect. Reduced-motion preference returns it to static artwork.
- Sitemap check covered all 22 listed URLs, their canonical URLs, metadata and HTTP status on the local server.
- Feed outage was encountered during local proxy troubleshooting. Bundled episode data remained available. Live retrieval succeeded with the environment’s proxy enabled. Cache refresh timing and logs still require ongoing production observation.

## Remaining validation

Real Safari/Firefox and device coverage, full keyboard/screen-reader audit, submission of a real contact enquiry, production Lighthouse/field data and full-page editorial review remain in the implementation plan. No founder biography or commercial service claims were invented. Founder story and approved additional content remain pending.

## Reproduce

Run `npm run build` and `npm run start`. Then `node scripts/verify-podcast.mjs http://localhost:3000` and `npm audit`.

Lighthouse reports are stored alongside this document under `docs/reports`. To reproduce, use Lighthouse mobile defaults against a production server. Cloud-specific proxy and certificate workarounds belong to the local test environment, not production configuration.
