"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { resolveIcon } from "@/lib/icons";
import type { Service } from "@/lib/queries";
import { prefersCalm, project, rubber, spring, track, velocity, type Samples } from "@/lib/spring";

const TONES = ["deep", "warm", ""];

/** A flickable row: native on touch, 1:1 drag with momentum for a mouse. */
export function Services({ services }: { services: Service[] }) {
  const railRef = useRef<HTMLDivElement>(null);
  const prev = useRef<HTMLButtonElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const step = useRef<(dir: number) => void>(() => {});

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    const tiles = () => [...rail.children] as HTMLElement[];
    const max = () => rail.scrollWidth - rail.clientWidth;
    const points = () => {
      const base = tiles()[0]?.offsetLeft ?? 0;
      return tiles().map((tile) => Math.min(tile.offsetLeft - base, max()));
    };
    const nearest = (x: number) =>
      points().reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));

    let shift = 0;
    let aim: number | null = null;
    const setShift = (s: number) => {
      shift = s;
      tiles().forEach((tile) => (tile.style.translate = s ? `${s}px 0` : ""));
    };
    const glide = spring((x) => {
      rail.scrollLeft = x;
    });
    const settle = spring(setShift);
    const rest = () => {
      rail.classList.remove("free");
      aim = null;
    };
    const slide = (target: number, v = 0) => {
      aim = target;
      rail.classList.add("free");
      if (prefersCalm()) {
        rail.scrollLeft = target;
        rest();
        return;
      }
      glide.go(rail.scrollLeft, target, v, v ? 0.85 : 1, 0.45, rest);
    };
    const halt = () => {
      if (!glide.moving) return;
      glide.stop();
      rest();
    };

    let drag: { x: number; from: number; live: boolean; samples: Samples } | null = null;

    const down = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return halt();
      glide.stop();
      settle.stop();
      aim = null;
      drag = { x: event.clientX, from: rail.scrollLeft - shift, live: false, samples: [] };
    };
    const move = (event: PointerEvent) => {
      if (!drag) return;
      const dx = event.clientX - drag.x;
      if (!drag.live) {
        if (Math.abs(dx) < 8) return;
        drag.live = true;
        rail.setPointerCapture(event.pointerId);
        rail.classList.add("free");
      }
      const raw = drag.from - dx;
      const inside = Math.max(0, Math.min(max(), raw));
      rail.scrollLeft = inside;
      setShift(-rubber(raw - inside, rail.clientWidth));
      track(drag.samples, raw);
    };
    let dragged = false;
    const release = () => {
      if (!drag) return;
      const ended = drag;
      drag = null;
      dragged = ended.live;
      if (shift) settle.go(shift, 0, 0, 1, 0.35);
      if (!ended.live) return rail.classList.remove("free");
      const v = velocity(ended.samples);
      slide(nearest(rail.scrollLeft + project(v, 0.995)), shift ? 0 : v);
    };
    // A drag that starts on a button must not also press it.
    const click = (event: MouseEvent) => {
      if (!dragged) return;
      dragged = false;
      event.preventDefault();
      event.stopPropagation();
    };
    const keys = (event: KeyboardEvent) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      step.current(event.key === "ArrowRight" ? 1 : -1);
    };
    const arrows = () => {
      if (prev.current) prev.current.disabled = rail.scrollLeft < 4;
      if (next.current) next.current.disabled = rail.scrollLeft > max() - 4;
    };
    step.current = (dir) => {
      const all = points();
      const now = aim ?? rail.scrollLeft;
      const target =
        dir > 0 ? all.find((v) => v > now + 4) : [...all].reverse().find((v) => v < now - 4);
      if (target !== undefined) slide(target);
    };

    const abort = new AbortController();
    const signal = abort.signal;
    rail.addEventListener("pointerdown", down, { signal });
    rail.addEventListener("pointermove", move, { signal });
    rail.addEventListener("pointerup", release, { signal });
    rail.addEventListener("pointercancel", release, { signal });
    rail.addEventListener("click", click, { capture: true, signal });
    rail.addEventListener("dragstart", (event) => event.preventDefault(), { signal });
    rail.addEventListener("wheel", halt, { passive: true, signal });
    rail.addEventListener("keydown", keys, { signal });
    rail.addEventListener("scroll", arrows, { passive: true, signal });
    addEventListener("resize", arrows, { signal });
    arrows();

    return () => {
      abort.abort();
      glide.stop();
      settle.stop();
    };
  }, []);

  if (services.length === 0) return null;

  /** Carry the chosen service into the contact form's project type. */
  const pick = (title: string) =>
    dispatchEvent(new CustomEvent("pick-service", { detail: title }));

  return (
    <section id="services">
      <div className="wrap head">
        <h2>Services</h2>
        <div className="arrows">
          <button ref={prev} type="button" className="press" aria-label="Previous service" onClick={() => step.current(-1)}>
            &#8592;
          </button>
          <button ref={next} type="button" className="press" aria-label="Next service" onClick={() => step.current(1)}>
            &#8594;
          </button>
        </div>
      </div>
      <div ref={railRef} className="rail" tabIndex={0} aria-label="Services, scroll sideways">
        {services.map((service, index) => {
          const Icon = resolveIcon(service.icon);
          return (
            <article key={service._id} className={`tile ${TONES[index % TONES.length]}`}>
              <Icon className="ico" strokeWidth={1.4} aria-hidden />
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <Link className="btn" href={service.ctaHref} onClick={() => pick(service.title)}>
                {service.ctaLabel}
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
