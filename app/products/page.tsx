import PageHeroArt from "@/components/PageHeroArt";
import type {Metadata} from "next";
import Link from "next/link";
import HqDirectory from "@/components/hq/HqDirectory";
export const metadata:Metadata={title:"Products and platforms",description:"Explore FlurziRush, EndNovel and Flurzi360, and see which Flurzi products are in development across commerce, finance, film and technology.",alternates:{canonical:"/products"}};
export default function ProductsPage(){return <div className="hq-products cinema-page cinema-page-products">
 <section className="hq-page-intro"><span className="hq-eyebrow">FLURZI PRODUCTS</span><h1>Explore our <em>products.</em></h1><p>Use Flurzi360 for work, discover stories on EndNovel or play games on FlurziRush. See what’s available today and what we’re developing.</p><PageHeroArt kind="products"/></section>
 <section className="hq-directory-section" aria-label="Explore FLURZIHQ platforms"><HqDirectory/></section>
 <section className="hq-stage-guide"><div><span className="hq-eyebrow">UNDERSTANDING THE ECOSYSTEM</span><h2>Product availability</h2><p>A website or product name alone does not indicate a launched service.</p></div><dl><div><dt>Version 1 available</dt><dd>An available release. Product pages distinguish its current capabilities from future development.</dd></div><div><dt>Expansion underway</dt><dd>Version 1 is available while the broader platform is being developed.</dd></div><div><dt>Preparing for launch</dt><dd>Launch work continues, including required integrations. Availability is not being announced yet.</dd></div><div><dt>In development</dt><dd>The product direction is taking shape. Features, pricing and launch timing are not confirmed.</dd></div></dl></section>
 <section className="hq-inline-invite"><h2>What’s new at Flurzi?</h2><Link className="hq-link" href="/newsroom">Read product updates <span aria-hidden="true">↗</span></Link></section></div>}
