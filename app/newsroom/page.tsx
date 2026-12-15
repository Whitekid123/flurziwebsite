import PageHeroArt from "@/components/PageHeroArt";
import Image from "next/image";
import Link from 'next/link';
import {stories,displayDate} from '@/lib/news';
import {getPodcast} from '@/lib/podcast';
import {artworkSrc} from '@/lib/podcast/artwork';
import {siteOrigin} from '@/lib/site-url';
import './press.css';

const title='Flurzi newsroom';
const description='Company news and product updates from Flurzi Limited, with guides to Flurzi360, EndNovel and FlurziRush and the latest podcast episodes.';
export const metadata={title,description,alternates:{canonical:'/newsroom'},openGraph:{title,description,url:'/newsroom',images:[stories[0].image]},twitter:{card:'summary_large_image',title,description,images:[stories[0].image]}};
export const revalidate=900;
export default async function Newsroom(){
  const show=await getPodcast();
  const schema={'@context':'https://schema.org','@type':'CollectionPage',name:title,url:siteOrigin+'/newsroom',hasPart:stories.map(s=>({'@type':'Article',headline:s.title,url:siteOrigin+'/newsroom/'+s.slug}))};
  return <div className="press">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/>
    <header><small>Flurzi Limited</small><h1>News<em>room.</em></h1><PageHeroArt kind="newsroom"/></header>
    <div className="bulletins">{stories.map((s,i)=><Link key={s.slug} href={'/newsroom/'+s.slug}>
      <figure><Image width={960} height={540} sizes="(max-width:800px) 88vw, 44vw" loading={i?"lazy":"eager"} fetchPriority={i?"auto":"high"} src={s.image} alt="" /></figure>
      <div><small>{s.category} · <time dateTime={s.date}>{displayDate(s.date)}</time></small>
      <h2>{s.title}</h2><p>{s.summary}</p><strong>Read more ↗</strong></div>
    </Link>)}</div>
    <section><small>From the podcast</small><h2>{show.title}</h2>
      {show.episodes.slice(0,3).map(e=><Link key={e.id} className="press-row" href={'/podcast/'+e.slug}><Image width={68} height={68} src={artworkSrc(e.image)} alt="" /><span>{e.title}</span><span aria-hidden="true">↗</span></Link>)}
      <Link className="press-more" href="/podcast">All episodes →</Link>
    </section>
    <section><small>Press and company information</small><h2>About Flurzi Limited</h2>
      <p>For a media enquiry, please include your publication, subject and deadline.</p>
      <div className="press-actions"><Link href="/contact?topic=business">Contact Flurzi ↗</Link><Link href="/about#people">Leadership and team ↗</Link><Link href="/services">Business services ↗</Link></div>
    </section>
  </div>
}
