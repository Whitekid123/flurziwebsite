import PageHeroArt from "@/components/PageHeroArt";
import type {Metadata} from "next";
import Link from "next/link";
import items from "../../lib/faq-content.json";
export const metadata:Metadata={title:"Frequently asked questions",description:"Answers about FLURZIHQ, its seven platforms, development stages, renamed products and business enquiries.",alternates:{canonical:"/faq"}};
const groups=[...new Set(items.map(q=>q.group))];
export default function FAQPage(){return <div className="cinema-page cinema-page-faq"><section className="hq-page-intro"><span className="hq-eyebrow">FREQUENTLY ASKED QUESTIONS</span><h1>A clearer picture<br/><em>of FLURZIHQ.</em></h1><p>The company, the ecosystem and the current position of our platforms.</p><PageHeroArt kind="faq"/></section><div className="hq-faq-layout hq-section"><aside><nav aria-label="FAQ topics">{groups.map(g=><a href={"#"+g.toLowerCase()} key={g}>{g}</a>)}</nav><Link href="/contact" className="hq-link">Enquiry options ↗</Link></aside><div>{groups.map(g=><section className="hq-faq-group" id={g.toLowerCase()} key={g}><h2>{g}</h2>{items.filter(q=>q.group===g).map(q=><details key={q.question} id={q.question==="What does FLURZIHQ mean?"?"brand-meaning":undefined}><summary>{q.question}<span aria-hidden="true">+</span></summary><p>{q.answer}</p></details>)}</section>)}</div></div></div>}
