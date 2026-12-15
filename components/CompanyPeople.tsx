import Image from "next/image";
import {companyPeople} from "@/lib/company-people";

export default function CompanyPeople() {
  return <section className="hq-section hq-company-people" id="people" aria-labelledby="company-people-heading">
    <div className="hq-kicker"><span>04 / OUR PEOPLE</span><span>FLURZIHQ</span></div>
    <div className="hq-section-heading"><h2 id="company-people-heading">Leadership and team.</h2></div>
    <div className="hq-company-people-grid">
      {companyPeople.map(person => <article className={"hq-company-person"+(!person.image?" hq-person-leadership":"")} key={person.id} aria-labelledby={"person-" + person.id}>
        <div className={person.image ? "hq-person-portrait" : "hq-leadership-monogram"}>
          {person.image ? <Image src={person.image} alt={person.name} width={640} height={800} sizes="(max-width:600px) 88vw, (max-width:900px) 44vw, 30vw" loading="lazy" quality={85}/> : <span className="hq-person-initials" aria-hidden="true">{person.initials}</span>}
        </div>
        <div className="hq-person-details">
          <h3 id={"person-" + person.id}>{person.name}</h3>
          <p className="hq-person-role">{person.role}</p>
          {person.bio && <p className="hq-person-bio">{person.bio}</p>}
        </div>
      </article>)}
    </div>
  </section>;
}
