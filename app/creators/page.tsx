import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ContactDraft from "@/components/ContactDraft";
import { contactConfig } from "@/lib/contact-config";
import { CREATOR_TOPIC } from "@/lib/contact-topics";
import { pageMetadata } from "@/lib/page-metadata";
import "./creators.css";

export const dynamic = "force-dynamic";

const creatorsApp = "https://flurzi-creators-ux.kamdave4real.chatgpt.site/";

export const metadata: Metadata = pageMetadata({
  path: "/creators",
  title: "Flurzi Creators | Podcast Creator Partnerships",
  description: "Promote The Part They Skip podcast with Flurzi Creators. See how verified referrals qualify for rewards and register your interest.",
});

export default function CreatorsPage() {
  const contact = contactConfig();

  return (
    <div className="creator-network">
      <section className="creator-hero">
        <div className="creator-shell creator-hero-inner">
          <div className="creator-lead">
            <p className="creator-label">Flurzi Creators</p>
            <h1>Share a show worth <em>listening to.</em></h1>
            <p>Promote <Link href="/podcast">The Part They Skip</Link> to your audience and earn rewards for verified podcast referrals.</p>
            <p className="creator-terms"><strong>£50 per 100,000 verified qualifying listeners.</strong><br />14 days to qualify, with at least 5 minutes of eligible playback per listener.</p>
            <div className="creator-actions">
              <a className="creator-button" href="#creator-interest">Register interest <span aria-hidden="true">↓</span></a>
              <a className="creator-text-link" href={creatorsApp}>Explore the Creators app <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <Image
            className="creator-poster"
            src="/creators/campaign-poster.jpg"
            width={1024}
            height={1536}
            alt="The Part They Skip Creators Network campaign poster"
            preload
            unoptimized
          />
        </div>
      </section>

      <section className="creator-shell creator-process" aria-labelledby="creator-process">
        <h2 id="creator-process">From enquiry to referral.</h2>
        <ol>
          <li><h3>Share your profile</h3><p>Tell us where you publish and how you’d introduce the podcast to your audience.</p></li>
          <li><h3>Get verified</h3><p>Flurzi reviews your profile and follows up with campaign terms and onboarding details.</p></li>
          <li><h3>Share your link</h3><p>Once approved, use your referral link so eligible listening can be credited to you.</p></li>
        </ol>
      </section>

      <section id="creator-interest" className="creator-interest">
        <div className="creator-shell creator-interest-inner">
          <div>
            <p className="creator-label">Creator enquiries</p>
            <h2>Tell us about your channel.</h2>
            <p>Send your public profile, main platform and a short promotion idea. We’ll review your details and contact you about next steps.</p>
          </div>
          <ContactDraft enabled={contact.ready} siteKey={contact.siteKey} initialTopic={CREATOR_TOPIC} creator />
        </div>
      </section>

      <section className="creator-shell creator-questions" aria-labelledby="creator-questions">
        <h2 id="creator-questions">Campaign questions</h2>
        <div>
          <details><summary>What counts as a qualifying listener?</summary><p>A verified listener who completes at least five minutes of eligible playback through your referral within the campaign window. Flurzi confirms eligible platforms during onboarding.</p></details>
          <details><summary>When are campaign rewards available?</summary><p>Rewards depend on campaign availability, approved funding and verified listening. Flurzi confirms the applicable terms before you promote.</p></details>
          <details><summary>Where do I go after approval?</summary><p>Follow the onboarding instructions from Flurzi. You can also <a href={creatorsApp}>explore the separate Creators app</a>.</p></details>
        </div>
      </section>
    </div>
  );
}
