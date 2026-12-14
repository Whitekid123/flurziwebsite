/** Set SITE_URL when the production site moves to its permanent domain. */
export const siteOrigin = new URL(process.env.SITE_URL || "https://flurziwebsite.vercel.app").origin;
