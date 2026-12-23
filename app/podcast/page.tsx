import Link from "next/link";
import {artworkSrc} from "@/lib/podcast/artwork";
import Image from "next/image";
import type {Metadata} from 'next';
import {getPodcast,podcastPlatforms} from '@/lib/podcast';
import {feedUrl} from '@/lib/podcast/feed';
import {siteOrigin} from '@/lib/site-url';
import {PodcastPlatforms,EpisodeCard,PodcastSchema} from '@/components/Podcast';
// Render against the shared RSS data cache without a second page cache.
export const dynamic = "force-dynamic";
const description='Listen to The Part They Skip (The Part They Sk🎙️p), the Flurzi Limited podcast. Discover conversations about relationships, money, ambition and everyday life.';
export const metadata:Metadata={title:'The Part They Skip | Flurzi Podcast',description,alternates:{canonical:'/podcast',types:{'application/rss+xml':feedUrl}},openGraph:{title:'The Part They Skip | Flurzi Podcast',description,url:'/podcast'},twitter:{card:'summary_large_image',title:'The Part They Skip | Flurzi Podcast',description}};
export default async function PodcastPage(){
 const show=await getPodcast();
 return <div className="corporate-page podcast-page">
 <PodcastSchema value={{'@context':'https://schema.org','@type':'PodcastSeries','@id':siteOrigin+'/podcast#series',name:'The Part They Skip',alternateName:show.title,url:siteOrigin+'/podcast',description,image:show.image,webFeed:feedUrl,inLanguage:'en',publisher:{'@type':'Organization',name:'Flurzi Limited'},sameAs:podcastPlatforms.map(p=>p.url)}}/>
 <section className="corporate-hero"><div><p className="corporate-eyebrow">The Part They Skip · The Flurzi podcast</p><h1>The Part<br/>They <em>Sk🎙️p.</em></h1><p>Relationships. Money. Ambition. The conversations that carry on after the conversation.</p><a className="corporate-button" href="#episodes">Explore episodes ↓</a></div><Image className="podcast-cover" src={artworkSrc(show.image)} alt={show.title+' cover artwork'} width={600} height={600} sizes="(max-width:760px) 88vw, 550px" fetchPriority="high" loading="eager"/></section>
 <section className="corporate-section"><h2>Find your next conversation.</h2><p>Listen here or follow the show on your preferred platform.</p><PodcastPlatforms/><Link className="corporate-link" href="/creators">Promote the podcast with Flurzi Creators ↗</Link></section>
 <section className="corporate-section episode-list" id="episodes"><p className="corporate-eyebrow">All episodes · {show.episodes.length}</p>{show.episodes.map(e=><EpisodeCard key={e.id} episode={e}/>)}</section>
 </div>;
}
