import Link from "next/link";

import {
  educationFacts,
  EXPERIENCE_SECTIONS,
  formatMonth,
  formatRange,
  type Cv,
  type CvCertification,
} from "@/lib/cv";

/** Label on the left, entries on the right: one rhythm for the whole CV. */
function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="wrap cvsec">
      <h2>{label}</h2>
      <div>{children}</div>
    </div>
  );
}

function Entry({
  title,
  subtitle,
  place,
  dates,
  children,
}: {
  title: string;
  subtitle?: string | null;
  place?: string | null;
  dates: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="entry">
      <div className="eh">
        <h3>{title}</h3>
        {dates ? <span>{dates}</span> : null}
      </div>
      {subtitle ? <p className="sub">{subtitle}</p> : null}
      {place ? <p className="where">{place}</p> : null}
      {children}
    </div>
  );
}

function List({ items, className }: { items: string[]; className: "tags" | "bul" }) {
  if (items.length === 0) return null;
  return (
    <ul className={className}>
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

function Certificate({ item }: { item: CvCertification }) {
  const place = [item.issuer, item.location, item.country].filter(Boolean).join(" · ");
  const when = item.inProgress ? "In progress" : formatMonth(item.date);

  return (
    <div className="entry cert">
      <div>
        <h3>{item.title}</h3>
        {place ? <p className="where">{place}</p> : null}
      </div>
      <div className="when">
        {item.grade ? <i>{item.grade}</i> : null}
        {when ? <span>{when}</span> : null}
      </div>
    </div>
  );
}

export function CvDocument({ cv }: { cv: Cv }) {
  const certificates = cv.certifications.filter((c) => c.category !== "language");
  const languageCertificates = cv.certifications.filter((c) => c.category === "language");

  return (
    <>
      {cv.education.length > 0 ? (
        <Section label="Education">
          {cv.education.map((item) => (
            <Entry
              key={item._id}
              title={item.qualification}
              subtitle={[item.institution, item.location, item.country].filter(Boolean).join(" · ")}
              dates={formatRange(item.startDate, item.endDate, item.current)}
            >
              <List items={educationFacts(item)} className="tags" />
              {item.description ? <p className="desc">{item.description}</p> : null}
              {item.coursework.length > 0 ? (
                <>
                  <p className="mini">Coursework</p>
                  <List items={item.coursework} className="tags" />
                </>
              ) : null}
              {item.awards.length > 0 ? (
                <>
                  <p className="mini">Awards</p>
                  <List items={item.awards} className="bul" />
                </>
              ) : null}
            </Entry>
          ))}
        </Section>
      ) : null}

      {EXPERIENCE_SECTIONS.map(({ category, label }) => {
        const items = cv.experience.filter((item) => item.category === category);
        if (items.length === 0) return null;
        return (
          <Section key={category} label={label}>
            {items.map((item) => (
              <Entry
                key={item._id}
                title={item.role}
                subtitle={item.organisation}
                place={item.location}
                dates={formatRange(item.startDate, item.endDate, item.current)}
              >
                <List items={item.highlights} className="bul" />
              </Entry>
            ))}
          </Section>
        );
      })}

      {cv.projects.length > 0 ? (
        <Section label="Selected projects">
          {cv.projects.map((item) => (
            <Entry
              key={item._id}
              title={item.role}
              subtitle={item.title}
              place={[item.organisation, item.location].filter(Boolean).join(" · ")}
              dates={formatRange(item.startDate, item.endDate, item.current)}
            >
              {item.summary ? <p className="desc">{item.summary}</p> : null}
              <List items={item.highlights} className="bul" />
              <List items={item.tools} className="tags" />
              {item.url ? (
                <Link className="more" href={item.url}>
                  Read the case study
                </Link>
              ) : null}
            </Entry>
          ))}
        </Section>
      ) : null}

      {certificates.length > 0 ? (
        <Section label="Certification">
          {certificates.map((item) => (
            <Certificate key={item._id} item={item} />
          ))}
        </Section>
      ) : null}

      {cv.languages.length > 0 || languageCertificates.length > 0 ? (
        <Section label="Languages">
          {cv.languages.length > 0 ? (
            <div className="spoken">
              {cv.languages.map((item) => (
                <div key={item._id}>
                  <b>{item.language}</b>
                  {item.level ? <span>{item.level}</span> : null}
                </div>
              ))}
            </div>
          ) : null}
          {languageCertificates.map((item) => (
            <Certificate key={item._id} item={item} />
          ))}
        </Section>
      ) : null}

      {cv.skills.length > 0 ? (
        <Section label="Skills">
          {cv.skills.map((group) => (
            <div key={group._id} className="entry">
              <p className="mini">{group.label}</p>
              <List items={group.items} className="tags" />
            </div>
          ))}
        </Section>
      ) : null}
    </>
  );
}
