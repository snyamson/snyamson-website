"use client";

import { useCallback, useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { prefersCalm, project, rubber, spring, track, velocity, type Samples } from "@/lib/spring";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
};

/** Bottom sheet: draggable, interruptible, and thrown shut by velocity. */
export function Sheet({ open, onClose, title, children }: SheetProps) {
  const [host, setHost] = useState<Element | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const y = useRef(0);
  const flung = useRef(0);
  const drag = useRef<{ offset: number; samples: Samples } | null>(null);
  const titleId = useId();

  const height = () => sheet.current?.offsetHeight ?? 0;
  const place = useCallback((value: number) => {
    y.current = value;
    if (!sheet.current || !scrim.current) return;
    sheet.current.style.transform = `translateY(${value}px)`;
    scrim.current.style.opacity = String(Math.max(0, Math.min(1, 1 - value / height())));
  }, []);
  const [mover] = useState(() => spring(place));

  useEffect(() => setHost(document.querySelector(".site")), []);

  useEffect(() => {
    const el = sheet.current;
    const back = scrim.current;
    if (!el || !back) return;

    const hide = () => {
      el.style.visibility = back.style.visibility = "hidden";
    };

    if (!open) {
      if (el.style.visibility !== "visible") return;
      back.style.pointerEvents = "none";
      if (prefersCalm()) hide();
      else mover.go(y.current, height(), flung.current, 1, 0.32, hide);
      flung.current = 0;
      return;
    }

    const opener = document.activeElement as HTMLElement | null;
    const page = document.getElementById("page");
    const wasHidden = el.style.visibility !== "visible";
    el.style.visibility = back.style.visibility = "visible";
    back.style.pointerEvents = "";
    if (page) page.inert = true;
    document.body.style.overflow = "hidden";

    if (prefersCalm()) place(0);
    else {
      if (wasHidden) place(height());
      mover.go(y.current, 0, 0, 1, 0.38);
    }
    closer.current?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      if (page) page.inert = false;
      document.body.style.overflow = "";
      opener?.focus({ preventScroll: true });
    };
  }, [open, host, mover, place, onClose]);

  function down(event: PointerEvent<HTMLDivElement>) {
    if (!open || (event.target as Element).closest("button")) return;
    mover.stop();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { offset: event.clientY - y.current, samples: [] };
  }

  function move(event: PointerEvent) {
    if (!drag.current) return;
    const raw = event.clientY - drag.current.offset;
    place(raw < 0 ? rubber(raw, height()) : raw);
    track(drag.current.samples, raw);
  }

  function up() {
    if (!drag.current) return;
    const v = velocity(drag.current.samples);
    drag.current = null;
    if (y.current + project(v, 0.99) > height() * 0.45) {
      flung.current = v;
      onClose();
    } else mover.go(y.current, 0, v, 0.8, 0.32);
  }

  if (!host) return null;

  return createPortal(
    <>
      <div ref={scrim} className="scrim" onClick={onClose} />
      <div ref={sheet} className="sheet" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="grab" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <h3 id={titleId}>{title}</h3>
          <button ref={closer} type="button" className="press" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="sbody">{children}</div>
      </div>
    </>,
    host,
  );
}
