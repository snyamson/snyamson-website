import type { Metadata } from "next";
import Link from "next/link";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { CvDocument } from "@/components/sections/CvDocument";
import { CvDownload } from "@/components/ui/CvDownload";
import { ScrollMotion } from "@/components/ui/ScrollMotion";
import { getCv } from "@/lib/getCv";
import { siteSettingsQuery, type SiteSettings } from "@/lib/queries";
import { seedSiteSettings } from "@/lib/seed";
import { JsonLd } from "@/components/ui/JsonLd";
import { breadcrumbSchema, profilePageSchema } from "@/lib/structuredData";
import { sanityFetch } from "@/sanity/client";
import { siteUrl } from "@/sanity/env";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getCv();
  return {
    title: "CV",
    description:
      profile.summary ||
      `Curriculum vitae for ${profile.fullName} — ${profile.headline}`,
    alternates: { canonical: "/cv" },
    openGraph: {
      title: `${profile.fullName} — CV`,
      description: profile.summary,
      url: `${siteUrl}/cv`,
      type: "profile",
    },
  };
}

export default async function CvPage() {
  const [settings, cv] = await Promise.all([
    sanityFetch<SiteSettings>(siteSettingsQuery, seedSiteSettings),
    getCv(),
  ]);

  const site: SiteSettings = { ...seedSiteSettings, ...settings };
  const { profile } = cv;

  return (
    <>
      <JsonLd
        data={[
          profilePageSchema({ siteUrl, cv }),
          breadcrumbSchema(siteUrl, [
            { name: "Home", path: "/" },
            { name: "CV", path: "/cv" },
          ]),
        ]}
      />

      <Navbar settings={site} />

      <main>
        <div className="wrap pagehead">
          <div className="row2">
            <Link className="back" href="/">
              &#8592; Back home
            </Link>
            {/* At the top as well as the foot: nobody should have to scroll for it. */}
            <CvDownload />
          </div>
          <h1 className="title">{profile.fullName}</h1>
          {profile.headline ? <p className="headline">{profile.headline}</p> : null}
          <ul className="contacts">
            {profile.location ? <li>{profile.location}</li> : null}
            {profile.email ? (
              <li>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </li>
            ) : null}
            {profile.phone ? (
              <li>
                <a href={`tel:${profile.phone.replace(/\s+/g, "")}`}>{profile.phone}</a>
              </li>
            ) : null}
            {profile.links.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noreferrer noopener">
                  {link.label}
                </a>
              </li>
            ))}
            {profile.nationality ? <li>{profile.nationality}</li> : null}
          </ul>
          {profile.summary ? <p className="lede wide">{profile.summary}</p> : null}
        </div>

        <CvDocument cv={cv} />

        <div className="wrap prompt">
          <div>
            <h2>Take a copy with you</h2>
            <p className="lede">
              Generated from this page, so the download is never a stale file sitting in a
              folder somewhere.
            </p>
          </div>
          <CvDownload />
        </div>
      </main>

      <Footer settings={site} />
      <ScrollMotion />
    </>
  );
}
