"use client";

import { useCallback, useState } from "react";

import { Sheet } from "@/components/ui/Sheet";

const FORMATS = [
  {
    value: "pdf",
    label: "PDF",
    note: "A4, print-ready, selectable text. What most applications ask for.",
  },
  {
    value: "html",
    label: "HTML",
    note: "One self-contained file. Opens in any browser, works offline.",
  },
];

/** The two formats come with an explanation: "PDF or HTML" alone says little. */
export function CvDownload() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <button type="button" className="btn" onClick={() => setOpen(true)}>
        Download CV
      </button>
      <Sheet open={open} onClose={close} title="Choose a format">
        <div className="formats">
          {FORMATS.map((format) => (
            /* A plain link: the server sends Content-Disposition. */
            <a key={format.value} href={`/api/cv/download?format=${format.value}`} onClick={close}>
              <b>{format.label}</b>
              <span>{format.note}</span>
            </a>
          ))}
        </div>
        <p>Generated from the live CV — always current.</p>
      </Sheet>
    </>
  );
}
