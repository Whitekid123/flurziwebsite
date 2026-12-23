import type { Metadata } from "next";

export function pageMetadata({ path, title, description, image = "/showcase/share.jpg" }: {
  path: `/${string}`;
  title: string;
  description: string;
  image?: string;
}): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website", siteName: "Flurzi HQ", locale: "en_GB",
      title, description, url: path, images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
