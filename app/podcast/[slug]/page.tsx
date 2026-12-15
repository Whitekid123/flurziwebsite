import {artworkSrc} from "@/lib/podcast/artwork";
import Image from "next/image";
import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound,permanentRedirect} from 'next/navigation';
import {getPodcast} from '@/lib/podcast';
import {episodeSummary} from '@/lib/podcast/summary';
import {durationLabel} from '@/lib/podcast/feed';
import {siteOrigin} from '@/lib/site-url';
import {PodcastPlatforms,PodcastSchema} from '@/components/Podcast';
export const revalidate=900;
// New feed episodes are rendered on demand without a deployment.
export const dynamicParams=true;
export async function generateStaticParams(){return (await getPodcast()).episodes.map(e=>({slug:e.slug}));}
async function episode(slug:string){const episodes=(await getPodcast()).episodes;const e=episodes.find(e=>e.slug===slug);if(e)return e;const moved=episodes.find(e=>e.slug.split('-').at(-1)===slug.split('-').at(-1));if(moved)permanentRedirect('/podcast/'+moved.slug);notFound();}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const e=await episode((await params).slug);const description=episodeSummary(e.title,e.description);return {title:e.title+' | Flurzi Podcast',description,alternates:{canonical:'/podcast/'+e.slug},openGraph:{type:'article',title:e.title,description,url:'/podcast/'+e.slug,images:[{url:e.image,alt:e.title}],publishedTime:e.published},twitter:{card:'summary_large_image',title:e.title,description,images:[e.image]}};}
export default async function EpisodePage({params}:{params:Promise<{slug:string}>}){
 const e=await episode((await params).slug);const url=siteOrigin+'/podcast/'+e.slug;
 return <div className="corporate-page podcast-page">
 <PodcastSchema value={{'@context':'https://schema.org','@type':'PodcastEpisode',name:e.title,description:e.description,url,image:e.image,datePublished:e.published,duration:'PT'+Math.floor(e.duration)+'S',associatedMedia:{'@type':'AudioObject',contentUrl:e.audio,encodingFormat:e.audioType},partOfSeries:{'@type':'PodcastSeries','@id':siteOrigin+'/podcast#series',name:'The Part They Skip',alternateName:(await getPodcast()).title,url:siteOrigin+'/podcast'}}}/>
 <section className="corporate-hero episode-hero"><div><Link className="corporate-link" href="/podcast">← All episodes</Link><p className="corporate-eyebrow"><time dateTime={e.published}>{new Date(e.published).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}</time> · {durationLabel(e.duration)}</p><h1>{e.title}</h1><audio controls preload="none" aria-label={'Listen to '+e.title}><source src={e.audio} type={e.audioType}/>Your browser does not support audio playback. <a href={e.audio}>Listen to the episode</a></audio><a className="corporate-link" href={e.source}>Listen on RSS.com ↗</a></div><Image className="podcast-cover" src={artworkSrc(e.image)} alt={'Artwork for '+e.title} width={600} height={600} sizes="(max-width:760px) 88vw, 550px" fetchPriority="high" loading="eager"/></section>
 <section className="corporate-section episode-notes"><h2>About this episode</h2>{e.description.split(/\n\s*\n/).map((p,i)=><p key={i}>{p}</p>)}<a className="corporate-link" href={'mailto:?subject='+encodeURIComponent(e.title)+'&body='+encodeURIComponent(url)}>Share by email ↗</a></section>
 <section className="corporate-section"><h2>Follow the show.</h2><PodcastPlatforms/></section></div>;
}
