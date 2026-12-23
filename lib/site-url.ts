/** SITE_URL is the public HTTPS origin used for discovery and sharing. */
export const siteOrigin = new URL(process.env.SITE_URL || "https://flurziwebsite.vercel.app").origin;
