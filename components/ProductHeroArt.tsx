import type {Platform} from "@/lib/site-content";
import {productScenes} from "@/lib/product-scenes";
import {HeroScene} from "./PageHeroArt";

export default function ProductHeroArt({platform}: {platform: Platform; number: number}) {
  return <HeroScene kind={platform.slug} src={productScenes[platform.slug]} />;
}
