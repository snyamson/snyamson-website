import { PortableText, type PortableTextComponents } from "@portabletext/react";

import type { PortableTextBlocks } from "@/lib/queries";

/** Case-study body copy. Element styles come from the page's `.chapter`. */
const components: PortableTextComponents = {
  marks: {
    link: ({ children, value }) => {
      const href = typeof value?.href === "string" ? value.href : undefined;
      if (!href) return <>{children}</>;
      const external = /^https?:\/\//.test(href);
      return (
        <a href={href} {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}>
          {children}
        </a>
      );
    },
  },
};

export function RichText({ value }: { value: PortableTextBlocks }) {
  if (!value || value.length === 0) return null;
  return <PortableText value={value} components={components} />;
}
