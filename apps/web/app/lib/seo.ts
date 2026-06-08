import { BRAND } from "./brand";

export const SITE_URL =
  (typeof process !== "undefined" && process.env?.SITE_URL?.replace(/\/+$/, "")) ||
  `https://${BRAND.domain}`;

export function absoluteUrl(path: string): string {
  if (!path.startsWith("/")) path = "/" + path;
  return `${SITE_URL}${path}`;
}

export interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article" | "product";
}

export function pageMeta({ title, description, path, image, type = "website" }: PageMetaInput) {
  const url = absoluteUrl(path);
  const ogImage = image ?? absoluteUrl("/logo.png");
  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },

    { property: "og:type", content: type },
    { property: "og:site_name", content: BRAND.name },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: ogImage },

    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: ogImage },
  ];
}
