import { BRAND } from "./brand";
import type { Product, Post } from "~/types";

export const SITE_URL =
  (typeof process !== "undefined" && process.env?.SITE_URL?.replace(/\/+$/, "")) ||
  `https://${BRAND.domain}`;

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  if (!path.startsWith("/")) path = "/" + path;
  return `${SITE_URL}${path}`;
}

export interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article" | "product";
  /** Keep the page out of search results (cart, checkout, search, auth...). */
  noindex?: boolean;
  /** Extra tags: JSON-LD, article times, product price, etc. */
  extra?: Record<string, unknown>[];
}

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

export function pageMeta({
  title, description, path, image, imageAlt, type = "website", noindex = false, extra = [],
}: PageMetaInput) {
  const url = absoluteUrl(path);
  const ogImage = absoluteUrl(image ?? "/logo.png");
  const desc = clip(description.replace(/\s+/g, " ").trim(), 160);
  const alt = imageAlt ?? title;
  return [
    { title },
    { name: "description", content: desc },
    {
      name: "robots",
      content: noindex
        ? "noindex, nofollow"
        : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    },
    { tagName: "link", rel: "canonical", href: url },

    { property: "og:type", content: type },
    { property: "og:site_name", content: BRAND.name },
    { property: "og:locale", content: "en_KE" },
    { property: "og:title", content: title },
    { property: "og:description", content: desc },
    { property: "og:url", content: url },
    { property: "og:image", content: ogImage },
    { property: "og:image:alt", content: alt },

    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: desc },
    { name: "twitter:image", content: ogImage },
    { name: "twitter:image:alt", content: alt },
    ...extra,
  ];
}

/** Shorthand for a JSON-LD <script> tag in a route's meta(). */
export const jsonLd = (data: Record<string, unknown>) => ({ "script:ld+json": data });

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return jsonLd({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  });
}

export function organizationLd() {
  return [
    jsonLd({
      "@context": "https://schema.org",
      "@type": "Store",
      name: BRAND.name,
      url: SITE_URL,
      logo: absoluteUrl("/logo.png"),
      image: absoluteUrl("/logo.png"),
      email: BRAND.email,
      telephone: BRAND.phone,
      address: { "@type": "PostalAddress", addressLocality: "Nairobi", addressCountry: "KE" },
      areaServed: "KE",
      priceRange: "KES",
    }),
    jsonLd({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: BRAND.name,
      url: SITE_URL,
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/search?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    }),
  ];
}

export function productLd(p: Product) {
  const url = absoluteUrl(`/products/${p.slug}`);
  return jsonLd({
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.sku,
    description: clip(p.description.replace(/\s+/g, " ").trim(), 500),
    image: (p.images ?? []).map(absoluteUrl),
    brand: { "@type": "Brand", name: p.brand },
    category: p.category?.name,
    url,
    ...(p.reviews > 0 && p.rating > 0
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviews } }
      : {}),
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "KES",
      price: p.price,
      itemCondition: "https://schema.org/NewCondition",
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: BRAND.name },
    },
  });
}

export function articleLd(post: Post) {
  return jsonLd({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage ? [absoluteUrl(post.coverImage)] : undefined,
    author: { "@type": "Person", name: post.author },
    publisher: { "@type": "Organization", name: BRAND.name, logo: { "@type": "ImageObject", url: absoluteUrl("/logo.png") } },
    datePublished: post.publishedAt ?? post.createdAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
  });
}

/** Meta for private / transactional pages that must not be indexed. */
export const noindexMeta = (title: string) => () => [
  { title },
  { name: "robots", content: "noindex, nofollow" },
];
