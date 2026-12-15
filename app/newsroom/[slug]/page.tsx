import Link from 'next/link';
import {notFound} from 'next/navigation';
import {stories,displayDate} from '@/lib/news';
import {COMPANY,platforms} from '@/lib/site-content';
import {siteOrigin} from '@/lib/site-url';
import '../press.css';

type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return stories.map(({slug})=>({slug}))}
async function article({params}:Props){
 const {slug}=await params;
 return stories.find(s=>s.slug===slug)??notFound();
}
export async function generateMetadata(props:Props){
 const {title,summary:description,image,date,slug}=await article(props);
 const url='/newsroom/'+slug;
 return {title,description,alternates:{canonical:url},openGraph:{title,description,url,type:'article',publishedTime:date,images:[image]},twitter:{title,description,card:'summary_large_image',images:[image]}};
}
export default async function Article(props:Props){
 const s=await article(props);
 const url=siteOrigin+'/newsroom/'+s.slug;
 const schema={'@context':'https://schema.org','@type':'Article',headline:s.title,datePublished:s.date,description:s.summary,image:siteOrigin+s.image,mainEntityOfPage:url,author:{'@type':'Organization',name:COMPANY.legalName,url:siteOrigin}};
 return <article className="press">
   <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/>
   <header><Link href="/newsroom">← Newsroom</Link><small>{s.category} · <time dateTime={s.date}>{displayDate(s.date)}</time></small>
   <h1>{s.title}</h1><p>{s.summary}</p></header>
   <img className="press-cover" src={s.image} alt="" />
   <section className="press-body">{s.paragraphs.map(text=><p key={text}>{text}</p>)}
   <div className="press-actions">{s.products.map(id=><Link key={id} href={'/products/'+id}>{platforms.find(p=>p.slug===id)?.name} ↗</Link>)}
   {!s.products.length&&<a href={COMPANY.record}>Companies House record ↗</a>}
   <a href={'mailto:?subject='+encodeURIComponent(s.title)+'&body='+encodeURIComponent(url)}>Share by email ↗</a></div></section>
 </article>
}
