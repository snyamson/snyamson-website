import Image from "next/image";
import Link from "next/link";

import type { Project } from "@/lib/queries";
import { urlForImage } from "@/sanity/image";

export function ProjectCard({ project }: { project: Project }) {
  const image = urlForImage(project.thumbnail)?.width(1200).height(900).url();

  return (
    <Link className="pcard press" href={`/work/${project.slug}`}>
      <span className={image ? "pic" : "pic blank"}>
        {image ? (
          <Image
            src={image}
            alt={project.thumbnail?.alt ?? ""}
            width={1200}
            height={900}
            sizes="(max-width: 760px) 100vw, 50vw"
          />
        ) : (
          project.year
        )}
      </span>
      <span className="ptext">
        <small>{[project.category, project.discipline].filter(Boolean).join(" • ")}</small>
        <b>{project.title}</b>
        <em>{project.year}</em>
      </span>
    </Link>
  );
}
