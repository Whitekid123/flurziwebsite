import {stories} from "@/lib/news";
import {getPodcast} from "@/lib/podcast";
import type { MetadataRoute } from "next";
import { platforms, LEGAL_LINKS } from "@/lib/site-content";
import { siteOrigin } from "@/lib/site-url";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { episodes } = await getPodcast();
  const paths = [
    "/", "/services", "/newsroom", ...stories.map(s=>"/newsroom/"+s.slug), "/podcast", "/creators", "/about", "/products", "/innovation", "/partnerships", "/contact", "/faq", "/testing-opportunity",
    ...platforms.map(product => "/products/" + product.slug),
    ...LEGAL_LINKS.map(link => link.href),
  ];
  return [
    ...paths.map(path => ({url: siteOrigin + path})),
    ...episodes.map(episode => ({url: siteOrigin + "/podcast/" + episode.slug, lastModified: episode.published})),
  ];
}
