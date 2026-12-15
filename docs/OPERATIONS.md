# Flurzi HQ operations

## Content editing

The root .pages.yml defines forms for news, FAQs and team records in [Pages CMS](https://app.pagescms.org/). A GitHub repository administrator must connect the Pages CMS app to Whitekid123/flurziwebsite and grant access to the intended editors. Select the branch you want to edit. Edits to main trigger a public deployment. Use a separate branch for review. The existing GitHub editor works independently of this connection. See [newsroom guidance](NEWSROOM.md).

## Search health

The search-health workflow runs on Mondays at 07:24 UTC when GitHub Actions is enabled. It can also be started under Actions. It reads the public sitemap, checks each page and fails on missing or duplicate titles, indexing blocks, unexpected redirects, missing descriptions, missing headings or incorrect canonical links.

For Google data, verify the URL-prefix property https://flurziwebsite.vercel.app/ in Search Console. If using HTML tag verification, set GOOGLE_SITE_VERIFICATION in Vercel to the content value and redeploy before verifying. Enable the Search Console API, grant the monitoring service account restricted access to this property and add its JSON credential as the GitHub Actions secret GSC_SERVICE_ACCOUNT. The workflow uses read-only access to compare two 28-day periods, allowing three days for reporting delays. Without this secret only the technical checks run. Update the monitoring URL when moving domains.

## Contact

Set RESEND_API_KEY, CONTACT_FROM (a verified sender), CONTACT_TO (the approved recipient), TURNSTILE_SECRET_KEY and NEXT_PUBLIC_TURNSTILE_SITE_KEY in Vercel production settings. Allow flurziwebsite.vercel.app on the Turnstile widget. CONTACT_ALLOWED_ORIGINS defaults to the configured SITE_URL or the public Vercel origin. If already set, include https://flurziwebsite.vercel.app explicitly. Redeploy. Check a real test enquiry with the receiving team before assuming inbox delivery.

## Verification

The production build passed. Chromium checks at 390 and 1440 pixels confirmed automatic WebGL activation, philosophy animation, pause and reduced motion. Mobile activation is automatic again, superseding the tap-only behaviour in the initial release. The old homepage Lighthouse result predates this change. Run node scripts/check-contact.mjs for the isolated mail-provider simulation, and node scripts/search-health.mjs for the public sitemap checks. Real provider credentials are unnecessary for either check.
