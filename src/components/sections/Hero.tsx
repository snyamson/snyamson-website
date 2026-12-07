import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import { Counter } from "@/components/ui/Counter";
import type { Hero as HeroData } from "@/lib/queries";
import { urlForImage } from "@/sanity/image";

/** Shipped portrait, used until one is uploaded in the Studio. */
const FALLBACK_PORTRAIT = "/hero-portrait.png";

export function Hero({ hero }: { hero: HeroData }) {
  const portrait =
    urlForImage(hero.portrait)?.width(1240).height(1550).url() ?? FALLBACK_PORTRAIT;

  return (
    <header className="hero wrap" id="home">
      <div className="stage">
        <div className="copy">
          {hero.railLabel ? <div className="role">{hero.railLabel}</div> : null}
          <h1 aria-label={hero.greeting}>
            {[...hero.greeting].map((letter, i) => (
              <span key={i} aria-hidden style={{ "--i": i } as CSSProperties}>
                {letter === " " ? " " : letter}
              </span>
            ))}
          </h1>
          <div className="claim">{hero.tagline}</div>
          <p className="body">{hero.bio}</p>
          <div className="cta">
            <Link className="btn" href={hero.primaryCta.href}>
              {hero.primaryCta.label}
            </Link>
            <Link className="btn ghost" href={hero.secondaryCta.href}>
              {hero.secondaryCta.label}
            </Link>
          </div>
        </div>
        <figure>
          <Image
            src={portrait}
            alt={hero.portrait?.alt ?? "Solomon Nyamson"}
            fill
            priority
            sizes="(max-width: 820px) 100vw, 40vw"
          />
        </figure>
      </div>
      {hero.stats.length > 0 ? (
        <div className="stats">
          {hero.stats.map((stat) => {
            const [, sign, figure] = /^(\D*)(.*)$/.exec(stat.value) ?? ["", "", stat.value];
            return (
              <div key={stat.label}>
                <b>
                  {sign}
                  <Counter value={figure} />
                </b>
                <span>{stat.label}</span>
              </div>
            );
          })}
        </div>
      ) : null}
    </header>
  );
}
