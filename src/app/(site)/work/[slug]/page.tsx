import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { RichText } from "@/components/ui/RichText";
import { ScrollMotion } from "@/components/ui/ScrollMotion";
import {
  nextProjects,
  projectBySlugQuery,
  projectSlugsQuery,
  projectsQuery,
  siteSettingsQuery,
  type PortableTextBlocks,
  type Project,
  type ProjectDetail,
  type SiteSettings,
} from "@/lib/queries";
import { seedProjectDetails, seedProjects, seedSiteSettings } from "@/lib/seed";
import { JsonLd } from "@/components/ui/JsonLd";
import { breadcrumbSchema, projectSchema } from "@/lib/structuredData";
import { sanityFetch } from "@/sanity/client";
import { siteUrl } from "@/sanity/env";
import { urlForImage } from "@/sanity/image";

export const revalidate = 60;

type PageProps = { params: Promise<{ slug: string }> };

/** Pre-render every known slug; anything new is rendered on demand. */
export async function generateStaticParams() {
  const slugs = await sanityFetch<string[]>(
    projectSlugsQuery,
    seedProjectDetails.map((project) => project.slug),
  );
  return slugs.map((slug) => ({ slug }));
}

async function getProject(slug: string): Promise<ProjectDetail | null> {
  const fallback = seedProjectDetails.find((project) => project.slug === slug) ?? null;
  return sanityFetch<ProjectDetail | null>(projectBySlugQuery, fallback, { slug });
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project not found" };

  return {
    title: project.title,
    description: project.summary ?? undefined,
    alternates: { canonical: `/work/${slug}` },
    openGraph: {
      title: project.title,
      description: project.summary ?? undefined,
      url: `${siteUrl}/work/${slug}`,
      type: "article",
    },
  };
}

/** A titled block of the case study. Renders nothing when the body is empty. */
function Chapter({
  label,
  body,
  children,
}: {
  label: string;
  body: PortableTextBlocks;
  children?: React.ReactNode;
}) {
  if ((!body || body.length === 0) && !children) return null;

  return (
    <section className="wrap chapter">
      <h2>{label}</h2>
      <div>
        <RichText value={body} />
        {children}
      </div>
    </section>
  );
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;

  const [settings, project, allProjects] = await Promise.all([
    sanityFetch<SiteSettings>(siteSettingsQuery, seedSiteSettings),
    getProject(slug),
    sanityFetch<Project[]>(projectsQuery, seedProjects),
  ]);

  if (!project) notFound();

  const site: SiteSettings = { ...seedSiteSettings, ...settings };
  const more = nextProjects(allProjects, slug);

  const bannerUrl = urlForImage(project.heroImage ?? project.thumbnail)
    ?.width(2000)
    .height(1000)
    .url();

  const facts = [
    project.client ? { label: "Client", value: project.client } : null,
    project.role ? { label: "Role", value: project.role } : null,
    project.duration ? { label: "Duration", value: project.duration } : null,
    project.year ? { label: "Year", value: project.year } : null,
  ].filter((fact): fact is { label: string; value: string } => fact !== null);

  const meta = [project.category, project.discipline].filter(Boolean).join(" • ");

  return (
    <>
      <JsonLd
        data={[
          projectSchema({ siteUrl, project, summary: project.summary }),
          breadcrumbSchema(siteUrl, [
            { name: "Home", path: "/" },
            { name: "Selected work", path: "/work" },
            { name: project.title, path: `/work/${project.slug}` },
          ]),
        ]}
      />

      <Navbar settings={site} />

      <main>
        <div className="wrap pagehead">
          <Link className="back" href="/work">
            &#8592; All work
          </Link>
          {meta ? <p className="label">{meta}</p> : null}
          <h1 className="title long">{project.title}</h1>
          {project.summary ? <p className="lede wide">{project.summary}</p> : null}
        </div>

        {bannerUrl ? (
          <div className="wrap">
            <div className="banner">
              <Image
                src={bannerUrl}
                alt={project.heroImage?.alt ?? project.thumbnail?.alt ?? project.title}
                width={2000}
                height={1000}
                priority
                sizes="100vw"
              />
            </div>
          </div>
        ) : null}

        <div className="wrap">
          <dl className="factrow">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
          <div className="toolrow">
            <ul className="tags">
              {project.tools.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
            {project.url ? (
              <a className="btn ghost" href={project.url} target="_blank" rel="noreferrer noopener">
                View live
              </a>
            ) : null}
          </div>
        </div>

        <Chapter label="The challenge" body={project.challenge} />
        <Chapter label="The approach" body={project.approach}>
          {project.gallery.length > 0 ? (
            <ul className="gallery">
              {project.gallery.map((image, index) => {
                const url = urlForImage(image)?.width(1000).height(750).url();
                if (!url) return null;
                return (
                  <li key={image.asset?._ref ?? index}>
                    <figure>
                      <Image
                        src={url}
                        alt={image.alt ?? ""}
                        width={1000}
                        height={750}
                        sizes="(max-width: 760px) 92vw, 32vw"
                      />
                      {image.caption ? <figcaption>{image.caption}</figcaption> : null}
                    </figure>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </Chapter>
        <Chapter label="The outcome" body={project.outcome} />

        {project.results.length > 0 ? (
          <div className="wrap">
            <div className="results">
              <h2>Results</h2>
              <dl>
                {project.results.map((result) => (
                  <div key={result.label} className="result">
                    <dt>{result.value}</dt>
                    <dd>{result.label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        ) : null}

        {more.length > 0 ? (
          <div className="wrap next">
            <div className="head">
              <h2>Next project</h2>
              <Link className="btn ghost" href="/work">
                All work
              </Link>
            </div>
            <div className="pgrid">
              {more.map((item) => (
                <ProjectCard key={item._id} project={item} />
              ))}
            </div>
          </div>
        ) : null}

        <div className="wrap prompt">
          <h2>Have a reporting problem that looks like this one?</h2>
          <Link className="btn" href="/#contact">
            Start a project
          </Link>
        </div>
      </main>

      <Footer settings={site} />
      <ScrollMotion key={slug} />
    </>
  );
}
