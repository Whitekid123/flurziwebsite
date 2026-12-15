import PageHeroArt from "@/components/PageHeroArt";
import Link from 'next/link';
import '../newsroom/press.css';
const title='Business services and partnerships';
const description='Explore Flurzi360 workforce software for employers and contact Flurzi Limited about business enquiries and product partnerships.';
export const metadata={title,description,alternates:{canonical:'/services'},openGraph:{title,description,url:'/services',images:['/showcase/review.webp']},twitter:{card:'summary_large_image',title,description,images:['/showcase/review.webp']}};
export default function Services(){
 return <div className="press">
  <header><small>Flurzi for organisations</small><h1>Business <em className="service-title">services.</em></h1>
  <p>Find workforce software for your organisation or discuss a partnership with a Flurzi product team.</p><PageHeroArt kind="services"/></header>
  <section className="press-split">
   <img fetchPriority="high" src="/showcase/review.webp" alt="" />
   <div><small>Flurzi360</small><h2>HR and sponsorship records</h2>
   <p>Flurzi HR brings worker details and employment documents together. Flurzi Sponsor helps employers organise sponsorship evidence, track deadlines and prepare for reviews.</p>
   <p>Teams that manage both can use Flurzi360 to work from the same employee record.</p>
   <div className="press-actions"><a href="https://flurzi360.com/">Compare options ↗</a><Link href="/contact?product=flurzi360">Ask about Flurzi360 →</Link></div></div>
  </section>
  <section><small>Commercial enquiries</small><h2>Propose a collaboration</h2>
  <p>Tell us which product you have in mind, who you want to reach and what each organisation would contribute. Include any dates that matter to your proposal.</p>
  <div className="press-actions"><Link href="/partnerships">Partnership opportunities →</Link><Link href="/contact?topic=business">Business enquiries →</Link></div></section>
  <section><small>For existing customers</small><h2>Product support</h2><p>Include the product name, device and a description of what happened. Please keep passwords and personal documents out of your message.</p><Link className="press-more" href="/contact?topic=support">Request support →</Link></section>
 </div>
}
