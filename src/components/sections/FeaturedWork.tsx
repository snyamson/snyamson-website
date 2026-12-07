import Link from "next/link";

import { WorkBands } from "@/components/sections/WorkBands";
import type { FeaturedProject } from "@/lib/queries";
import { urlForImage } from "@/sanity/image";

export function FeaturedWork({ projects }: { projects: FeaturedProject[] }) {
  if (projects.length === 0) return null;

  const items = projects.slice(0, 4).map((project) => ({
    slug: project.slug,
    title: project.title,
    meta: [project.category, project.discipline].filter(Boolean).join(" • "),
    summary: project.summary,
    year: project.year,
    image: urlForImage(project.thumbnail)?.width(1200).height(900).url() ?? null,
    alt: project.thumbnail?.alt ?? "",
    facts: (
      [
        ["Client", project.client],
        ["Role", project.role],
        ["Duration", project.duration],
        ["Year", project.year],
      ] as [string, string | null][]
    ).filter((fact): fact is [string, string] => Boolean(fact[1])),
    results: project.results ?? [],
  }));

  return (
    <section id="work" className="wrap">
      <div className="head">
        <h2>Selected work</h2>
        <Link className="btn ghost" href="/work">
          View all projects
        </Link>
      </div>
      <WorkBands items={items} />
    </section>
  );
}
