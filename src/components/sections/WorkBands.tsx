"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useState, type MouseEvent } from "react";

import { Sheet } from "@/components/ui/Sheet";
import type { ProjectResult } from "@/lib/queries";

type Item = {
  slug: string;
  title: string;
  meta: string;
  summary: string | null;
  year: string | null;
  image: string | null;
  alt: string;
  facts: [string, string][];
  results: ProjectResult[];
};

/** Each band opens a summary pop-up that leads to the full case study. */
export function WorkBands({ items }: { items: Item[] }) {
  const [current, setCurrent] = useState<Item | null>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  function peek(event: MouseEvent, item: Item) {
    // A real link underneath: new-tab clicks and no-script visits still work.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setCurrent(item);
    setOpen(true);
  }

  return (
    <>
      <div>
        {items.map((item) => (
          <a
            key={item.slug}
            className="band press"
            href={`/work/${item.slug}`}
            onClick={(event) => peek(event, item)}
          >
            <span className={item.image ? "art" : "pic blank"}>
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.alt}
                  width={1200}
                  height={900}
                  sizes="(max-width: 760px) 100vw, 52vw"
                />
              ) : (
                item.year
              )}
            </span>
            <span className="story">
              <small>{item.meta}</small>
              <h3>{item.title}</h3>
              <span className="sum">{item.summary}</span>
              <span className="yr">{item.year}</span>
            </span>
          </a>
        ))}
      </div>

      <Sheet open={open} onClose={close} title={current?.title ?? ""}>
        {current ? (
          <>
            <dl className="meta">
              {current.facts.map(([label, value]) => (
                <div key={label} style={{ display: "contents" }}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <p>{current.summary}</p>
            <div className="facts">
              {current.results.map((result) => (
                <div key={result.label}>
                  <b>{result.value}</b>
                  <span>{result.label}</span>
                </div>
              ))}
            </div>
            <Link className="btn full" href={`/work/${current.slug}`}>
              Read the case study
            </Link>
          </>
        ) : null}
      </Sheet>
    </>
  );
}
