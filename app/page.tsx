import type { Metadata } from "next";
import Link from "next/link";
import { Horizon, Preview, Shelf, Opening, Workforce, Directory } from "@/components/Showcase";
import { platforms } from "@/lib/site-content";
import "./showcase.css";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  title: { absolute: "Flurzi HQ — Software for work, stories and play" },
  description: "Meet Flurzi, the technology company behind FlurziRush, EndNovel and Flurzi360.",
};

export default function Home() {
  return <div className="showcase">
    <Opening />
    <section className="company-chapter">
      <div className="company-art"><Horizon /></div>
      <div className="chapter-copy">
        <span className="caption">About Flurzi</span>
        <h2>Different ideas.<br/>One <em>home.</em></h2>
        <p>Flurzi is a UK technology company. Our teams build software for employers, publish serial fiction and bring games to the web.</p>
        <p>Three of our seven platforms are live. The others are taking shape across film, commerce, financial planning and intelligent systems.</p>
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
      <div className="chapter-copy">
        <span className="caption">EndNovel</span>
        <h2>Just one more<br/><em>chapter.</em></h2>
        <p>Follow a story as it unfolds, chapter by chapter. Explore serial fiction and audiobooks, from fantasy and romance to science fiction.</p>
        <div className="novel-actions">
          <a className="pill" href="https://endnovel-flurzi.com/stories" data-platform="endnovel" data-conversion="platform_access">Start reading</a>
          <Preview />
        </div>
      </div>
      <Shelf />
    </section>
    <Workforce />
    <Directory items={platforms.map(({slug, name, category, status, stage}) => ({slug, name, category, status, stage}))} />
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
        <h2>What’s on<br/>your <em>mind?</em></h2>
        <p>Ask about a product, share feedback or talk to us about a project.</p>
        <a href="/contact" className="pill">Get in touch</a>
      </div>
    </section>
  </div>;
}
