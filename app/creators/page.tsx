import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ContactDraft from "@/components/ContactDraft";
import { contactConfig } from "@/lib/contact-config";
import { CREATOR_TOPIC } from "@/lib/contact-topics";
import "./creators.css";

export const dynamic = "force-dynamic";

const creatorsApp = "https://flurzi-creators-ux.kamdave4real.chatgpt.site/";
const description = "Register your interest in promoting The Part They Skip podcast with Flurzi Creators.";

export const metadata: Metadata = {
  title: "Flurzi Creators",
  description,
  alternates: { canonical: "/creators" },
  openGraph: { title: "Flurzi Creators", description, url: "/creators", images: ["/podcast/artwork-0.webp"] },
};

export default function CreatorsPage() {
  const contact = contactConfig();
  return (
    <div className="cinema-page creators-page">
      <section className="hq-page-intro creators-hero">
        <div>
          <span className="hq-eyebrow">Flurzi Creators</span>
          <h1>Bring your audience.<br /><em>Earn for real listens.</em></h1>
          <p>Introduce your audience to <Link href="/podcast">The Part They Skip</Link>, Flurzi’s podcast on work, money, relationships and everyday life.</p>
          <div className="creators-actions">
            <a className="hq-solid-link" href="#creator-interest">Register interest</a>
            <a className="hq-link" href={creatorsApp}>Explore the Creators app ↗</a>
          </div>
        </div>
        <figure>
          <Image src="/podcast/artwork-0.webp" alt="The Part They Skip podcast cover" width={600} height={600} sizes="(max-width: 760px) 90vw, 38vw" priority />
          <figcaption>The Part They Skip · A Flurzi podcast</figcaption>
        </figure>
      </section>

      <section className="hq-section creators-details" aria-labelledby="creator-reward">
        <div className="creators-reward">
          <span className="hq-eyebrow">Podcast campaign</span>
          <h2 id="creator-reward">£50</h2>
          <p>per 100,000 verified qualifying listeners</p>
        </div>
        <div>
          <h2>How it works</h2>
          <ol>
            <li><strong>Share your channel.</strong> Tell us where you publish and how you’d introduce the podcast.</li>
            <li><strong>Get verified.</strong> Flurzi reviews your interest and follows up with onboarding and campaign terms.</li>
            <li><strong>Promote with your referral link.</strong> The initial campaign runs for 14 days. Each qualifying listener completes at least five minutes of eligible playback through your referral.</li>
          </ol>
          <p>Rewards depend on campaign availability, approved funding and verified listening. Flurzi confirms eligible platforms and campaign terms during onboarding.</p>
        </div>
      </section>

      <section id="creator-interest" className="hq-section hq-contact-layout creators-interest">
        <div>
          <span className="hq-eyebrow">Creator enquiries</span>
          <h2>Register your interest</h2>
          <p>Share your public creator profile, main platform and a short introduction. The Flurzi team will review your details and contact you about next steps.</p>
          <a className="hq-link" href={creatorsApp}>Explore the Creators app ↗</a>
        </div>
        <ContactDraft enabled={contact.ready} siteKey={contact.siteKey} initialTopic={CREATOR_TOPIC} creator />
      </section>
    </div>
  );
}
