"use client";

import { useEffect } from "react";

import { prefersCalm } from "@/lib/spring";

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* selector, x offset, y offset, stagger */
const ENTRANCES: [string, number, number, number][] = [
  ["#work .head, .side, #services .head, #process .head", 0, 44, 0],
  [".band", 0, 90, 0],
  [".line", 48, 0, 0],
  [".rail", 0, 60, 0],
  [".stairs>div", -90, 0, 14],
  [".openc>div:first-child", 0, 60, 0],
  [".openc>div:last-child", 0, 90, 0],
  ["footer>div", 0, 36, 18],
  [".pcard", 0, 70, 0],
  [".chapter, .cvsec .entry, .prompt, .next .head", 0, 44, 0],
  [".results", 0, 70, 0],
  [".result", 0, 36, 14],
];

/**
 * Entrances tied to scroll position, so they follow the hand and reverse with
 * it. Rendered once per page; it uses the individual `translate` property so
 * it never fights hover or press transforms.
 */
export function ScrollMotion() {
  useEffect(() => {
    if (prefersCalm()) return;

    const all = (selector: string) => [
      ...document.querySelectorAll<HTMLElement>(`#page ${selector.split(",").join(", #page ")}`),
    ];
    const items = ENTRANCES.flatMap(([selector, x, y, lag]) =>
      all(selector).map((el, i) => ({ el, x, y, lag: lag * i, dy: 0 })),
    );
    const art = all(".band .art img");
    const heroImage = all(".hero figure img")[0];
    const heroCopy = all(".stage .copy")[0];
    const split = all(".split")[0];
    const lines = all(".line");

    let queued = 0;
    const frame = () => {
      queued = 0;
      const vh = innerHeight;
      const left = document.documentElement.scrollHeight - vh - scrollY;
      const tail = clamp(1 - left / (vh * 0.35));

      for (const item of items) {
        const top = item.el.getBoundingClientRect().top - item.dy;
        if (top > vh * 1.3) continue;
        const p = Math.max(clamp((vh * 0.98 - top - item.lag) / (vh * 0.3)), tail);
        const e = 1 - (1 - p) ** 3;
        item.dy = (1 - e) * item.y;
        item.el.style.translate = p === 1 ? "" : `${(1 - e) * item.x}px ${item.dy}px`;
        item.el.style.opacity = p === 1 ? "" : (0.08 + 0.92 * e).toFixed(3);
      }

      for (const image of art) {
        const box = image.parentElement!.getBoundingClientRect();
        if (box.bottom < 0 || box.top > vh) continue;
        const offset = clamp((box.top + box.height / 2 - vh / 2) / vh, -0.7, 0.7);
        image.style.translate = `0 ${(offset * -26).toFixed(1)}px`;
      }

      if (heroImage && heroCopy && scrollY < vh * 1.2) {
        heroImage.style.translate = `0 ${(scrollY * 0.12).toFixed(1)}px`;
        heroCopy.style.translate = `0 ${(scrollY * -0.06).toFixed(1)}px`;
      }

      if (split) {
        const box = split.getBoundingClientRect();
        const mid = vh * 0.55;
        const focusing = box.top < mid && box.bottom > mid - 80;
        split.classList.toggle("focusing", focusing);
        let best: HTMLElement | null = null;
        let distance = Infinity;
        for (const line of lines) {
          const r = line.getBoundingClientRect();
          const d = Math.abs(r.top + r.height / 2 - mid);
          if (d < distance) {
            distance = d;
            best = line;
          }
        }
        lines.forEach((line) => line.classList.toggle("on", focusing && line === best));
      }
    };
    const ask = () => {
      queued ||= requestAnimationFrame(frame);
    };

    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    ask();

    return () => {
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
      cancelAnimationFrame(queued);
      items.forEach(({ el }) => (el.style.translate = el.style.opacity = ""));
    };
  }, []);

  return null;
}
