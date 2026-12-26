import PageHeroArt from "@/components/PageHeroArt";
import type {Metadata} from "next";
import Link from "next/link";

const testerGroupUrl = "https://chat.whatsapp.com/H74YdbXZ9hfL6eix4injMI?s=cl&p=i&iam=2";
const description = "Join the Flurzi WhatsApp group for software testing opportunities. Selected tests may pay up to £10 per test.";

export const metadata:Metadata={
  title:"Quality testing opportunity",
  description,
  alternates:{canonical:"/testing-opportunity"},
  openGraph:{title:"Quality testing opportunity",description,url:"/testing-opportunity"},
  twitter:{card:"summary_large_image",title:"Quality testing opportunity",description},
};

export default function TestingOpportunityPage(){
  return <div className="cinema-page cinema-page-testing">
    <section className="hq-page-intro">
      <span className="hq-eyebrow">WORK WITH FLURZIHQ</span>
      <h1>Help us test<br/><em>what we build.</em></h1>
      <p>Join our WhatsApp group to hear about Flurzi software testing opportunities.</p>
    <PageHeroArt kind="testing"/></section>
    <section className="hq-section">
      <div className="hq-section-heading">
        <h2>Put products<br/>through their paces.</h2>
        <p>We invite testers to try assigned product experiences, follow the test instructions and share clear feedback about what works and what needs attention.</p>
      </div>
      <div className="hq-scope-grid">
        <article><h3>Fees</h3><p>Selected tests may pay up to £10 per test. We confirm the fee and scope before you accept an assignment. Joining the group does not guarantee a paid test.</p></article>
        <article><h3>Join the tester group</h3><p>Open the WhatsApp invitation below to join the group and hear about upcoming tests.</p></article>
        <article><h3>What happens next</h3><p>We’ll share available assignments and their requirements in the group so you can see which tests suit your devices and availability.</p></article>
      </div>
      <a className="hq-solid-link" href={testerGroupUrl}>Join the WhatsApp tester group <span aria-hidden="true">↗</span></a>
      <p className="hq-form-explanation">See our <Link href="/privacy-policy">privacy information</Link>.</p>
    </section>
  </div>;
}
