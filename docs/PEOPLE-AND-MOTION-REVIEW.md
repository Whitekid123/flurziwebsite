# People archive and motion review

Reviewed 15 December 2026.

## Repository evidence

Fetched the complete Git history, removing the shallow-clone limit, and fetched both GitHub branches. The history contains 33 commits at the start of this review.

- Commit b7ca9cf introduces Sharon Jebet Bungei's supplied portrait and full biography.
- Commit 90f458e includes the supplied Praise Oshin and Modesola Oguntuyo portrait assets.
- Commit 4360dbb contains the fuller biographies for Praise, Sharon and Modesola. These have been restored verbatim into content/team.json.
- The tracked portrait assets are praise-oshin.jpg, sharon-jebet-bungei.jpg and modesola-oguntuyo.png. All three remain on the Company page and now use responsive image optimisation.
- David and Josh have empty image and biography fields in the historical people records. No matching portrait was found anywhere in the fetched history. Their profiles now use deliberate typography, their recorded names and roles, and short descriptions derived only from those roles.

The founder introduction uses the existing founder name, company incorporation date and current product portfolio. It is a concise company introduction, without invented personal experiences or quotations. Additional portraits or a longer personal story are optional future editorial additions, without blocking this release.

## Motion and content corrections

Each product preview now introduces its own content on scroll. EndNovel reveals reading lines and chapter progress. Flurzi360 brings records and statuses into view. Commit animates its illustrative planning bars. FlurziX introduces its planned trust checklist. FlurziRush introduces its game artwork and shelf. Cortex draws its system connections. Cinema opens its poster panels in perspective and introduces the hero screen in perspective.

Section headings and supplied portraits have scroll transitions. Motion respects the visitor's reduced-motion preference, retains readable text and preserves existing preview values. Preview sequences run once. Homepage book video and crystal animation retain pause controls. No animation changes an availability claim.

The old FlurziRush preview label incorrectly said “In development” while its product page describes an operational service. The preview now says “Illustrative preview”.

## Verification

Run scripts/check-product-motion.mjs against the production build to check all seven product previews with motion enabled and reduced. It also verifies all five profile biographies and that all supplied portraits decode. Run scripts/check-home-media.mjs to verify the homepage book video plays and pauses, crystal controls work and reduced motion pauses video on phone and desktop. scripts/check-release.mjs covers the 27 pages, automated accessibility and internal links.

The production build passed. All 27 pages passed the phone and desktop accessibility/layout checks, and all 40 internal links and anchors resolved. All seven product previews progressed with motion enabled and remained still with reduced motion. All five biographies and three portrait images passed. Homepage media controls and playback passed at 390 and 1440 pixels. Final profile crops were inspected on phone and desktop.
