import type { Metadata } from "next";
import Link from "next/link";
import { platforms } from "@/lib/site-content";
import { Horizon, Preview } from "@/components/Showcase";
import "./showcase.css";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  title: { absolute: "Flurzi HQ — Software for work, stories and play" },
  description: "Meet Flurzi, the technology company behind FlurziRush, EndNovel and Flurzi360.",
};

const products = [
  { slug: "flurzirush", image: "/showcase/rush.webp", action: "Play games",
    copy: "Jump into a race, solve a puzzle or challenge a friend, right in your browser." },
  { slug: "endnovel", image: "/flagship/assets/endnovel-art.webp", action: "Start reading",
    copy: "Discover serial fiction and audiobooks, then pick up where you left off." },
  { slug: "flurzi360", image: "/showcase/records.webp", action: "Visit Flurzi360",
    copy: "Manage employee records, documents and sponsorship checks in one workspace." },
];

function Arrow({ down = false }) {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" aria-hidden="true" style={{ transform: down ? "rotate(90deg)" : "rotate(-45deg)" }}>
    <path d="M3 12h17m-7-7 7 7-7 7" />
  </svg>;
}

export default function Home() {
  return <div className="showcase">
    <section className="horizon">
      <Horizon />
      <div className="opening-copy">
        <h1>One company.<br/><span>Many worlds.</span></h1>
        <p>Flurzi builds apps for the way we work, the stories we read and the games we play.</p>
        <div className="opening-actions">
          <a href="#products">Explore products <Arrow down /></a>
          <Link href="/about">Our company <Arrow /></Link>
        </div>
      </div>
    </section>
    <section id="products" className="lineup">
      <div className="lineup-title">
        <h2>Our products</h2>
        <Link href="/products">View all platforms <Arrow /></Link>
      </div>
      <div className="product-row">
        {products.map(({slug, image, action, copy}) => {
          const product = platforms.find(item => item.slug === slug)!;
          const url = slug === "flurzi360" ? "https://flurzi360.com/" : product.url;
          return <article key={slug} className={slug}>
            <div className="product-frame">
              <a href={url} aria-label={action} data-platform={slug} data-conversion="platform_access">
                <img src={image} alt="" loading="lazy" />
              </a>
              {slug === "endnovel" && <Preview />}
            </div>
            <h3><Link href={'/products/' + slug}>{product.name}</Link></h3>
            <p>{copy}</p>
            <a href={url} data-platform={slug} data-conversion="platform_access">{action} <Arrow /></a>
          </article>;
        })}
      </div>
    </section>
  </div>;
}
