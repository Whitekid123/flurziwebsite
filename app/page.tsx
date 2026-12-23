import {artworkSrc} from "@/lib/podcast/artwork";
import Image from "next/image";
import FoundingPhilosophy from "@/components/FoundingPhilosophy";
import { getPodcast } from "@/lib/podcast";
import { Loop, Race, CrystalPanel } from "@/components/Motion";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { Preview, Shelf, Opening, Workforce, Directory } from "@/components/Showcase";
import { siteOrigin } from "@/lib/site-url";
import { COMPANY, platforms } from "@/lib/site-content";
import "./showcase.css";

export const metadata = pageMetadata({
  path: "/",
  title: "Flurzi HQ | Workforce Software, Digital Reading & Online Games",
  description: "Explore Flurzi360 for HR and workforce compliance, read serial fiction on EndNovel and play browser games on FlurziRush. Meet the UK company behind all three.",
});

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization", "@id": siteOrigin + "/#company",
      name: "Flurzi HQ", alternateName: "Flurzi", legalName: COMPANY.legalName,
      url: siteOrigin + "/", logo: siteOrigin + "/media/flurzi-icon.png",
      foundingDate: "2025-08-11", sameAs: [COMPANY.record],
    },
    {
      "@type": "WebSite", name: "Flurzi HQ", url: siteOrigin + "/",
      publisher: {"@id": siteOrigin + "/#company"}, inLanguage: "en-GB",
    },
  ],
};

export default async function Home() {
  return <div className="showcase">
    <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
    }} />
    <Opening />
    <section className="company-chapter" id="company">
      <nav className="product-fold" aria-label="Explore the three live apps">
        <CrystalPanel />
        {[
          ["novel","EndNovel","library"],
          ["rush","FlurziRush","rush"]
        ].map(([id,name,art]) => <a href={"#"+id} key={id}>
          <img src={"/showcase/"+art+".webp"} loading="lazy" alt="" />
          <span>{name}</span>
        </a>)}
      </nav>
      <div className="chapter-copy">
        <span className="caption">About Flurzi</span>
        <h2>The company<br/>behind the <em>apps.</em></h2>
        <p>Founded in 2025, Flurzi is a UK software company. Our three live products help employers manage their teams, readers follow a series and players find their next game.</p>
        <p>We’re developing four more platforms for film, online shopping, financial planning and intelligent systems.</p>
        <Link className="text-link" href="/about">Our company</Link>
      </div>
    </section>
    <section id="products" className="live-intro">
      <h2>Explore our <em>products.</em></h2>
      <nav aria-label="Jump to a live product">
        <a href="#rush">FlurziRush</a><a href="#novel">EndNovel</a><a href="#work">Flurzi360</a>
      </nav>
    </section>
    <section id="rush" className="rush-chapter">
      <Race />
      <img className="scene" src="/showcase/rush.webp" loading="lazy" alt="" />
      <div className="chapter-copy">
        <span className="caption">FlurziRush</span>
        <h2>Pick a game.<br/>Jump <em>in.</em></h2>
        <p>Race through city streets, take on a friend or settle into a puzzle. Play straight from your browser.</p>
        <a className="pill" href="https://www.flurzirush.com/" data-platform="flurzirush" data-conversion="platform_access">Play games</a>
      </div>
      <nav className="genres" aria-label="Browse games by genre">
        {["Racing","Adventure","Puzzle","Sports","Multiplayer"].map(genre =>
          <a key={genre} href={"https://www.flurzirush.com/#browse/" + genre.toLowerCase()}>{genre}</a>)}
      </nav>
    </section>
    <section id="novel" className="novel-chapter">
      <Loop />
      <div className="chapter-copy">
        <span className="caption">EndNovel</span>
        <h2>Just one more<br/><em>chapter.</em></h2>
        <p>Read a series as new chapters arrive or take an audiobook on your commute. Explore romance, fantasy and science fiction.</p>
        <div className="novel-actions">
          <a className="pill" href="https://endnovel-flurzi.com/stories" data-platform="endnovel" data-conversion="platform_access">Start reading</a>
          <Preview />
        </div>
      </div>
    </section>
    <section className="library" aria-label="EndNovel collection">
      <Loop phone />
      <Shelf />
    </section>
    <Workforce />
    <Directory items={platforms.map(({slug, name, category, status, stage}) => ({slug, name, category, status, stage}))} />
    <FoundingPhilosophy />
    <section className="podcast-teaser"><Image src={artworkSrc((await getPodcast()).image)} alt="The Part They Sk🎙️p podcast artwork" width={600} height={600} sizes="(max-width:760px) 88vw, 470px"/><div><span className="caption">The Flurzi podcast</span><h2>The Part<br/>They <em>Sk🎙️p.</em></h2><p>Relationships, money, ambition and the conversations that deserve more time.</p><Link className="text-link" href="/podcast">Discover the episodes</Link></div></section>
    <section className="connections">
      <h2>Inside <em>Flurzi.</em></h2>
      <div>
        <Link href="/innovation">
          <img src="/showcase/technology.webp" alt="" loading="lazy" />
          <span>Technology &amp; innovation</span>
          <h3>What we’re building</h3>
          <strong className="text-link">Explore our technology</strong>
        </Link>
        <Link href="/partnerships">
          <img src="/showcase/partners.webp" alt="" loading="lazy" />
          <span>Partnerships</span>
          <h3>Work with our teams</h3>
          <strong className="text-link">Explore partnerships</strong>
        </Link>
      </div>
    </section>
    <section className="invitation">
      <img className="scene" src="/showcase/london.webp" alt="" loading="lazy" />
      <div className="chapter-copy">
        <span className="caption">Contact Flurzi HQ</span>
        <h2>Talk to <em>Flurzi.</em></h2>
        <p>Ask about a product, share feedback or talk to us about a project.</p>
        <a href="/contact" className="pill">Get in touch</a>
      </div>
    </section>
    <section className="home-creators" aria-labelledby="home-creators-title">
      <div>
        <h2 id="home-creators-title">Flurzi Creators</h2>
        <p>Promote The Part They Skip to your audience. Earn £50 per 100,000 verified qualifying listeners.</p>
      </div>
      <Link className="text-link" href="/creators">Explore the Creators Network</Link>
    </section>
  </div>;
}
