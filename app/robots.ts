import type {MetadataRoute} from "next";
import { siteOrigin } from "@/lib/site-url";
export default function robots(): MetadataRoute.Robots {
  const preview = process.env.VERCEL_ENV === "preview";
  return {rules: preview ? {userAgent: "*", disallow: "/"} : {userAgent: "*", allow: "/", disallow: "/api/"}, sitemap: siteOrigin + "/sitemap.xml"};
}
