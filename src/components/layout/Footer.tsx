import Link from "next/link";

import { Logo } from "@/components/ui/Logo";
import { resolveHref } from "@/lib/href";
import {
  contactQuery,
  type Contact,
  type SiteSettings,
  type SocialPlatform,
} from "@/lib/queries";
import { seedContact } from "@/lib/seed";
import { sanityFetch } from "@/sanity/client";

const SOCIAL_LABELS: Record<SocialPlatform, string> = {
  linkedin: "LinkedIn",
  github: "GitHub",
  twitter: "Twitter",
  facebook: "Facebook",
  youtube: "YouTube",
  medium: "Medium",
};

export async function Footer({ settings }: { settings: SiteSettings }) {
  const contact = await sanityFetch<Contact>(contactQuery, seedContact);

  return (
    <footer className="wrap">
      <div>
        <b>
          <Logo text={settings.logoText} />
        </b>
        <p>{settings.footerBlurb}</p>
        <p className="reach">
          {settings.email ? (
            <>
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
              <br />
            </>
          ) : null}
          {contact.availabilityNote}
        </p>
      </div>
      <div>
        <span>Navigate</span>
        <ul>
          {settings.footerLinks.map((link) => (
            <li key={`${link.label}-${link.href}`}>
              {/* The footer is on every route, so anchors resolve against home. */}
              <Link href={resolveHref(link.href, false)}>{link.label}</Link>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <span>Get in touch</span>
        <ul>
          {settings.socials.map((social) => (
            <li key={social.platform}>
              <a href={social.url} target="_blank" rel="noreferrer noopener">
                {SOCIAL_LABELS[social.platform]}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="legal">
        <span>{settings.copyright}</span>
        <a href="#">Back to top</a>
      </div>
    </footer>
  );
}
