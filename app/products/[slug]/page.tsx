import ProductHeroArt from "@/components/ProductHeroArt";
import type {Metadata} from "next";
import Link from "next/link";
import {notFound,permanentRedirect} from "next/navigation";
import PlatformArtwork from "@/components/PlatformArtwork";
import HqProductVisual from "@/components/hq/HqProductVisual";
import {platforms} from "@/lib/site-content";
const aliases:Record<string,string>={sponsorsafe:"flurzi360",playvault:"flurzirush","flurzi-x":"flurzix"};
export function generateStaticParams(){return [...platforms.map(p=>({slug:p.slug})),...Object.keys(aliases).map(slug=>({slug}))]}
export const dynamicParams=false;
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const p=platforms.find(p=>p.slug===(aliases[slug]||slug));if(!p)return {};
 const title=p.name+" — "+p.category;
 const description=p.summary+" "+p.status+".";
 const url="/products/"+p.slug;
 const images=[p.image||"/showcase/technology.webp"];
 return {title,description,alternates:{canonical:url},openGraph:{title,description,url,images},twitter:{card:"summary_large_image",title,description,images}};
}
export default async function ProductPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(aliases[slug])permanentRedirect("/products/"+aliases[slug]);const index=platforms.findIndex(p=>p.slug===slug);if(index<0)notFound();const p=platforms[index],next=platforms[(index+1)%platforms.length];return <div className={"hq-platform cinema-page cinema-page-product cinema-product-"+p.slug}>
 <section className="hq-product-intro"><Link className="hq-back-link" href="/products">← All platforms</Link><span className="hq-eyebrow">{p.category}</span><h1>{p.name}</h1><div className="hq-product-intro-bottom"><p>{p.summary}</p><span className={"platform-status status-"+p.stage}><i/>{p.status}</span></div><div className="hq-detail-actions">{p.url&&<a className="hq-solid-link" href={p.url} data-conversion={p.stage==="operational"||p.stage==="expansion"?"platform_access":"product_website"} data-platform={p.slug} target="_blank" rel="noopener noreferrer">{p.linkLabel} ↗<span className="sr-only"> (opens in a new tab)</span></a>}{p.loginUrl&&<a className="hq-link" href={p.loginUrl} target="_blank" rel="noopener noreferrer">Sign in<span className="sr-only"> (opens in a new tab)</span></a>}{p.downloads?.map(link=><a className="hq-link" href={link.url} key={link.url} target="_blank" rel="noopener noreferrer" data-conversion="app_download" data-platform={p.slug}>{link.label}<span className="sr-only"> (opens in a new tab)</span></a>)}<Link className="hq-link" href={"/contact?product="+p.slug}>Platform enquiry <span aria-hidden="true">↗</span></Link></div><ProductHeroArt platform={p} number={index+1}/></section>
 <div className="hq-detail-visual"><HqProductVisual platform={p}/></div>
 {p.image&&<figure className="hq-brand-figure"><PlatformArtwork platform={p} preview/><figcaption>{p.imageCaption}</figcaption></figure>}
 <section className="hq-detail-overview"><div><span className="hq-eyebrow">THE PLATFORM</span><h2>{p.audience}.</h2></div><div><p className="hq-lead">{p.description}</p><div className="hq-availability-note"><span className="hq-eyebrow">CURRENT POSITION</span><p>{p.note}</p></div></div></section>
 {["v1","development"].map(release=>{const features=p.features.filter(f=>f.release===release);return features.length>0&&<section className="hq-detail-scope" key={release} aria-label={release==="v1"?"Version 1 features":"Features in development"}><div className="hq-section-heading"><h2>{release==="v1"?"Available in Version 1.":"Still in development."}</h2><p>{release==="v1"?"Visit the product website for current features and plan limits.":"These features are planned. Availability and release dates may change."}</p></div><div className="hq-scope-grid">{features.map((f,i)=><article key={f.title}><span>{release==="v1"?"VERSION 1":"IN DEVELOPMENT"} / 0{i+1}</span><h3>{f.title}</h3><p>{f.body}</p></article>)}</div></section>})}
 <section className="hq-inline-invite"><div><span className="hq-eyebrow">PART OF FLURZIHQ</span><h2>The company behind {p.name}.</h2></div><Link className="hq-link" href="/about">Meet the company <span aria-hidden="true">↗</span></Link></section><Link className="hq-next-product" href={"/products/"+next.slug}><span>Explore another platform</span><strong>{next.name}</strong><span aria-hidden="true">↗</span></Link></div>}
