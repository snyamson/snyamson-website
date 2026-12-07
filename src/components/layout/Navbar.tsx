"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { Logo } from "@/components/ui/Logo";
import { resolveHref } from "@/lib/href";
import type { SiteSettings } from "@/lib/queries";

export function Navbar({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [section, setSection] = useState("");
  const nav = useRef<HTMLElement>(null);
  const pill = useRef<HTMLLIElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  const active = isHome
    ? section
    : pathname.startsWith("/work")
      ? "#work"
      : pathname;

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      setScrolled(scrollY > 24);

      let current = "";
      for (const link of settings.navLinks) {
        if (!link.href.startsWith("#")) continue;
        const el = document.getElementById(link.href.slice(1));
        if (el && el.getBoundingClientRect().top < innerHeight * 0.45) current = link.href;
      }
      setSection(current);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [settings.navLinks, pathname]);

  /* One highlight that slides to wherever you are. */
  useLayoutEffect(() => {
    const move = () => {
      const mark = pill.current;
      const link = nav.current?.querySelector<HTMLElement>("a[aria-current]");
      if (!mark) return;
      if (!link?.parentElement) {
        mark.style.opacity = "0";
        return;
      }
      mark.style.opacity = "1";
      mark.style.width = `${link.offsetWidth}px`;
      mark.style.translate = `${link.parentElement.offsetLeft}px 0`;
    };
    move();
    document.fonts?.ready.then(move);
    addEventListener("resize", move);
    return () => removeEventListener("resize", move);
  }, [active]);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: MouseEvent) => {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("click", outside);
    addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("click", outside);
      removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <>
      <div ref={bar} className="progress" aria-hidden />
      <nav
        ref={nav}
        aria-label="Main"
        className={[scrolled && "scrolled", open && "menu-open"].filter(Boolean).join(" ")}
      >
        <Link className="brand" href={isHome ? "#" : "/"}>
          <Logo text={settings.logoText} />
        </Link>
        <ul id="menu">
          <li ref={pill} className="pill" aria-hidden />
          {settings.navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={resolveHref(link.href, isHome)}
                aria-current={active === link.href ? "true" : undefined}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="navend">
          <Link className="btn sm" href={resolveHref(settings.ctaHref, isHome)}>
            {settings.ctaLabel}
          </Link>
          <button
            type="button"
            className="burger press"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen((value) => !value)}
          >
            <i />
            <i />
          </button>
        </div>
      </nav>
    </>
  );
}
