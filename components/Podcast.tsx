import {artworkSrc} from "@/lib/podcast/artwork";
import Image from "next/image";
import Link from 'next/link';
import { podcastPlatforms } from '@/lib/podcast';
import {episodeSummary} from "@/lib/podcast/summary";
import { durationLabel, type Episode } from '@/lib/podcast/feed';
export function PodcastPlatforms(){return <nav className="podcast-platforms" aria-label="Listen on podcast platforms">{podcastPlatforms.map(p=><a href={p.url} key={p.name}><img src={'/podcast/'+p.logo+'.svg'} alt="" width="22" height="22"/>{p.name}</a>)}</nav>}
export function EpisodeCard({episode:e}:{episode:Episode}){return <article className="episode-card">
  <Link href={'/podcast/'+e.slug} tabIndex={-1} aria-hidden="true"><Image src={artworkSrc(e.image)} width={600} height={600} sizes="(max-width:760px) 88vw, 550px" loading="lazy" alt=""/></Link>
  <div><p className="corporate-eyebrow"><time dateTime={e.published}>{new Date(e.published).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}</time> · {durationLabel(e.duration)}</p><h2><Link href={'/podcast/'+e.slug}>{e.title}</Link></h2><p>{episodeSummary(e.title,e.description,220)}</p><Link className="corporate-link" href={'/podcast/'+e.slug}>Listen to episode <span aria-hidden="true">↗</span></Link></div>
</article>}
export function PodcastSchema({value}:{value:object}){return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(value).replace(/</g,'\\u003c')}}/>}
