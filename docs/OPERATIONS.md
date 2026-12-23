# Flurzi HQ operations

## Content editing

The root .pages.yml defines forms for news, FAQs and team records in [Pages CMS](https://app.pagescms.org/). A GitHub repository administrator must connect the Pages CMS app to Whitekid123/flurziwebsite and grant access to the intended editors. Select the branch you want to edit. Edits to main trigger a public deployment. Use a separate branch for review. The existing GitHub editor works independently of this connection. See [newsroom guidance](NEWSROOM.md).

## Search health

The search-health workflow runs on Mondays at 07:24 UTC when GitHub Actions is enabled. It can also be started under Actions. It reads the public sitemap, checks each page and fails on missing or duplicate titles, indexing blocks, unexpected redirects, missing descriptions, missing headings or incorrect canonical links.

For Google data, verify the URL-prefix property https://flurziwebsite.vercel.app/ in Search Console. If using HTML tag verification, set GOOGLE_SITE_VERIFICATION in Vercel to the content value and redeploy before verifying. Enable the Search Console API, grant the monitoring service account restricted access to this property and add its JSON credential as the GitHub Actions secret GSC_SERVICE_ACCOUNT. The workflow uses read-only access to compare two 28-day periods, allowing three days for reporting delays. Without this secret only the technical checks run. Update the monitoring URL when moving domains.

### Canonical domain

Set SITE_URL to the exact public HTTPS origin in the Vercel production project and GitHub Actions repository variables. The same origin drives HTML canonicals, social metadata, structured data, sitemap, robots and analytics page URLs. Site navigation uses relative paths. Connect the chosen hostname to the current production deployment and verify HTTPS before promoting the domain. Configure permanent redirects from any retired HQ aliases once the final hostname serves all routes. Apply the same hostname to Turnstile and contact origin settings, and verify the matching property in Search Console.

To check a local build against its canonical configuration, run `node scripts/search-health.mjs http://localhost:3000` with the same SITE_URL as the app.

## Contact

Set RESEND_API_KEY, CONTACT_FROM (a verified sender), CONTACT_TO (the approved recipient), TURNSTILE_SECRET_KEY and NEXT_PUBLIC_TURNSTILE_SITE_KEY in Vercel production settings. Allow flurziwebsite.vercel.app on the Turnstile widget. CONTACT_ALLOWED_ORIGINS defaults to the configured SITE_URL or the public Vercel origin. If already set, include https://flurziwebsite.vercel.app explicitly. Redeploy. Check a real test enquiry with the receiving team before assuming inbox delivery.

## Flurzi Creators

The public /creators page introduces the podcast campaign and links to the separate Creators app preview. Its interest form uses the existing Turnstile and Resend enquiry pipeline. Set CREATOR_ENQUIRY_TO to send creator interest to a dedicated inbox. With no override, submissions use CONTACT_TO. If online delivery is unconfigured, the page offers a prefilled email to the published Flurzi contact address. The email workflow leaves verification and onboarding with the Flurzi team.

## Verification

The production build passed. Chromium checks at 390 and 1440 pixels confirmed automatic WebGL activation, philosophy animation, pause and reduced motion. Mobile activation is automatic again, superseding the tap-only behaviour in the initial release. The old homepage Lighthouse result predates this change. Run node scripts/check-contact.mjs for the isolated mail-provider simulation, and node scripts/search-health.mjs for the public sitemap checks. Real provider credentials are unnecessary for either check.

## Director review, 15 December 2026

The podcast name uses “The Part They Skip” in metadata and structured data while preserving the stylised branding. Episode descriptions select complete sentences, skip the voicemail invitation, and use a short editorial fallback when necessary. The corporate telephone is +44 24 7510 7676.

Podcast pages, the catalogue and sitemap render on request and share one validated RSS cache with 15-minute revalidation. New episode URLs and their metadata and PodcastEpisode data appear from the feed without a deployment. Revalidation is request-driven, so publication is eventually reflected rather than guaranteed at an exact minute. The podcast synchronisation workflow requests and verifies the catalogue, sitemap and all feed episode pages every 30 minutes when GitHub Actions is enabled. A newly published episode can briefly cause an alert while stale caches refresh. Review the next run before treating this as a persistent fault. GitHub schedules can be delayed.

Account activation remains separate from code validation. Resend requires a company account and sender-domain DNS verification. Turnstile requires a company Cloudflare account and a widget allowed on the live hostname. Add the five contact settings described above to Vercel and redeploy, then verify an enquiry arrives in the approved inbox. Use company-controlled accounts, with recovery and administration retained by the company.

Google Search Console requires a Google account, property verification and sitemap submission. Setting a verification tag alone does not complete ownership verification or sitemap submission. Read-only reporting additionally needs the service account configuration described above. No search ranking guarantee follows from passing technical checks.
