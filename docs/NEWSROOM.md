# Publishing a Flurzi update

Editors with repository access can use the GitHub web editor in [content/news](../content/news). Each JSON file creates one permanent article and its entry in the newsroom and sitemap. No separate update to the article list is needed. Podcast episodes come directly from RSS.com.

1. Copy an existing article into a new file on an editorial branch. A name like `reading-guide.json` gives the article the address `/newsroom/reading-guide`. Keep the filename stable after publication.
2. Enter a headline, category, publication date in YYYY-MM-DD format, a short summary and an array of paragraphs. Enter the date the article is published. Describe earlier events with their own dates in the text.
3. Choose an existing WebP from [showcase](../public/showcase) or [flagship assets](../public/flagship/assets). Use the public path beginning with /showcase/ or /flagship/assets/. Use a landscape image with no essential information near its edges.
4. Set products to a list of relevant product identifiers. The supported identifiers are endnovel, flurzi360, flurzirush, commit, cinema, flurzix and cortex. Use an empty list for a company announcement.
5. Check the product names, availability, dates and image rights. Review the article through a pull request. The build validates required fields and product identifiers. Merging into main triggers publication. Future dates do not schedule publication, so keep drafts on branches.

## Sources for the first edition

- [Companies House](https://find-and-update.company-information.service.gov.uk/company/16640198) confirms the registered name, company number, incorporation date and previous name.
- The existing About timeline records the October product renames. Current product descriptions were checked against [Flurzi360](https://flurzi360.com/), [FlurziRush](https://www.flurzirush.com/) and [EndNovel](https://endnovel-flurzi.com/).
- The earlier [company site](https://www.flurzi.com/about) still lists four products. Flurzi HQ uses the current seven-product directory and the three live products confirmed by the team.

## Release checks on 15 December 2026

The production build passed. Chromium checks at 390, 940 and 1440 pixels covered article navigation, product links, support email subjects and horizontal overflow. No email was sent. Website form delivery depends on the mail provider and Turnstile configuration.

Local Lighthouse mobile simulation on the production build gave the following results. These are single lab runs. Field performance will vary.

| Page | Performance | Accessibility | Best practices | SEO | Largest contentful paint | Layout shift |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Newsroom | 91 | 100 | 100 | 100 | 3.0 s | 0.011 |
| Business services | 99 | 100 | 100 | 100 | 2.0 s | 0.001 |
