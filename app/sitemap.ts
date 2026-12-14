import type { MetadataRoute } from "next";
import { platforms, LEGAL_LINKS } from "@/lib/site-content";
import { siteOrigin } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/", "/about", "/products", "/innovation", "/partnerships", "/contact", "/faq", "/testing-opportunity",
    ...platforms.map(product => "/products/" + product.slug),
    ...LEGAL_LINKS.map(link => link.href),
  ];
  return paths.map(path => ({url: siteOrigin + path}));
}
