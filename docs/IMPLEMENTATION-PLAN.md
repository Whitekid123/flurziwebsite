# FlurziHQ corporate platform implementation

This plan translates Kam’s messages dated 14 December 2026 into staged deliverables. The requested Cinema deadline is 16 December 2026. The HQ improvements must be scheduled alongside existing agreed deliveries. No completion dates are assumed for the full HQ programme.

## Release 1

- Establish the podcast from the supplied RSS.com show, with directory, native listening, individual indexable pages, canonical URLs, episode metadata and JSON-LD, official platform links and sitemap integration.
- Revalidate validated feed data every 900 seconds on demand. An eligible request starts refresh, so this is a cache interval rather than a guaranteed publication deadline. New slugs resolve without redeployment.
- Retain successful cache entries during upstream refresh failure. On a cold start failure, serve the bundled verified feed snapshot. Report failures to server logs.
- Add the exact founding philosophy to the homepage and About page. The explanatory paragraph is editorial interpretation. The founder’s story remains pending.
- Apply Manrope and Instrument Serif and shared corporate ink/paper colours to corporate pages. Preserve product artwork.
- Correct analytics origin and expose the podcast in navigation.
- Produce measured performance and functional evidence.

## Audit findings and remaining work

| Area | Evidence | Next action | Dependency |
| --- | --- | --- | --- |
| Design consistency | Homepage used blue/white and Manrope while subpages used green/cream and Inter Tight/Georgia. Several stylesheets contain hard-coded colours. | Shared type and primary surfaces corrected in Release 1. Audit remaining components, gradients, states and spacing across all pages. Consolidate duplicate CSS. | Visual review of each page |
| SEO | Existing canonical and sitemap infrastructure exists. Podcast pages were absent. Analytics still pointed at the old domain. | Complete a keyword-to-page map, unique social metadata across remaining pages, internal linking and search monitoring. | Access to Search Console and preferred permanent domain configuration |
| Editorial | About page called the founding philosophy an earlier motto. Product timeline mentioned only EndNovel. | Corrected those passages. Complete an editorial review of legal, product, FAQ, forms, leadership and corporate pages. | Approved services, biographies and milestones |
| Podcast | Verified RSS.com feed contains two episodes and lists four external directories. | Release 1 supplies podcast pages and automatic refresh. Add transcript support if the publisher supplies transcripts. Review server logs and cache behaviour in production. | Feed hosting remains external |
| Newsroom | No newsroom route or publishing model. | Define news/announcement records with author, publication date, summary, image and product relationship. Build index and article pages. | Approved launch stories and editorial ownership |
| Commercial services | Existing partnership and contact pages. No confirmed commercial service catalogue. | Confirm offers and intended enquiries, then publish service pages with appropriate calls to action. | Approved service descriptions |
| Leadership | Existing people records include supplied names, roles, biographies and some photos. | Review accuracy and standardise profile presentation. | Approved missing biographies and photography |
| Content management | Company and product information currently maintained in code. | Select an editor-friendly CMS after defining editors, approval workflow and required content types. Reuse the same records across pages. | Hosting/account access and editor requirements |
| Performance | Motion, 3D, fonts, video and large imagery need measurement on each representative template. | Optimise assets, loading and client JavaScript. Measure homepage, product, corporate, podcast and contact templates. | Production measurements and actual devices |
| Accessibility | Automated checks alone cannot establish accessibility. | Keyboard, focus, menu/dialog, audio, contrast, zoom and reduced-motion checks. | Manual browser/device review |
| Security | Existing response headers and contact endpoint. | Review form validation, rate limiting, delivery failures, dependency advisories and authorisation before CMS rollout. | Deployment configuration and email provider access |
| QA | Prior checks existed mainly outside the repository. | Version meaningful checks and evidence with each release. Expand browser coverage and contact delivery verification. | Real browser/device availability |

## Podcast sources

Verified against the RSS.com directory page and supplied embed.

- https://rss.com/podcasts/the-part-they-sk-p
- https://media.rss.com/the-part-they-sk-p/feed.xml
- https://open.spotify.com/show/79RspodCEg7TdTVkMXTiIi
- https://podcasts.apple.com/podcast/id6831842394
- https://music.amazon.com/podcasts/36779221-de0a-4e72-993f-ce104bfe4168
- https://podcastindex.org/podcast/8104599

Feed episode titles and descriptions are publisher content and remain as supplied. Website introductory text is edited independently. Artwork and audio load from the publisher. Local SVG platform logos come from Simple Icons under CC0, with platform trademarks belonging to their owners.

## Acceptance and ownership

For each release, record what shipped, test environment, measured scores and limitations. Director targets are Performance 90+, Accessibility 95+, Best Practices 95+, Technical SEO ideally 100. A passing Lighthouse score does not establish search rankings, complete accessibility or security.

The next practical priorities are the full component/editorial audit, production performance remediation, newsroom content model and CMS selection. Founder story, services and leadership material can be incorporated as approved content becomes available. Flurzi Cinema requires its own agreed scope before the 16 December delivery is assessed.

## Mobile motion loading

The lightweight logo artwork and animated crystal are shown immediately. On narrow screens the full WebGL emblem starts when tapped, to reduce initial JavaScript and rendering cost. Desktop retains automatic 3D motion. Reduced-motion visitors retain the still artwork.

## Completion review, 15 December 2026

The historical next-action table above is superseded by COMPLETION-REVIEW.md for current status. Newsroom, services, CMS forms, the internal-page design audit, search content mapping and the final functional checks are delivered. Account connections and approved missing corporate content remain external dependencies. The older tap-only mobile WebGL note above has been superseded by the automatic activation described in OPERATIONS.md.
