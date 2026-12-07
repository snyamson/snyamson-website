import type { Metadata } from "next";
import Link from "next/link";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { ScrollMotion } from "@/components/ui/ScrollMotion";
import {
  projectsQuery,
  siteSettingsQuery,
  type Project,
  type SiteSettings,
} from "@/lib/queries";
import { seedProjects, seedSiteSettings } from "@/lib/seed";
import { breadcrumbSchema } from "@/lib/structuredData";
import { JsonLd } from "@/components/ui/JsonLd";
import { sanityFetch } from "@/sanity/client";
import { siteUrl } from "@/sanity/env";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Selected work",
  description:
    "Pipelines, indicator libraries and dashboards built for programme teams, response coordinators and sustainability leads.",
  alternates: { canonical: "/work" },
  openGraph: {
    title: "Selected work",
    description:
      "Pipelines, indicator libraries and dashboards built for programme teams, response coordinators and sustainability leads.",
    url: `${siteUrl}/work`,
    type: "website",
  },
};

export default async function WorkPage() {
  const [settings, projects] = await Promise.all([
    sanityFetch<SiteSettings>(siteSettingsQuery, seedSiteSettings),
    sanityFetch<Project[]>(projectsQuery, seedProjects),
  ]);

  const site: SiteSettings = { ...seedSiteSettings, ...settings };

  return (
    <>
      <JsonLd
        data={breadcrumbSchema(siteUrl, [
          { name: "Home", path: "/" },
          { name: "Selected work", path: "/work" },
        ])}
      />

      <Navbar settings={site} />

      <main>
        <div className="wrap pagehead">
          <Link className="back" href="/">
            &#8592; Back home
          </Link>
          <div className="two">
            <h1 className="title">Selected work</h1>
            <div>
              <p className="lede">
                Pipelines, indicator libraries and dashboards built for programme teams,
                response coordinators and sustainability leads. Every one had to survive an
                audit, a handover, or a donor asking where a number came from.
              </p>
              <p className="count">
                <b>{String(projects.length).padStart(2, "0")}</b>{" "}
                {projects.length === 1 ? "project" : "projects"}
              </p>
            </div>
          </div>
        </div>

        <div className="wrap pgrid">
          {projects.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </div>

        <div className="wrap prompt">
          <h2>Have a reporting problem that looks like one of these?</h2>
          <Link className="btn" href="/#contact">
            Start a project
          </Link>
        </div>
      </main>

      <Footer settings={site} />
      <ScrollMotion />
    </>
  );
}
