import { serverFetch } from "~/lib/server-api";
import { absoluteUrl } from "~/lib/seo";
import type { PaginatedResponse, Product, Post, Category } from "~/types";

interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq?: "daily" | "weekly" | "monthly";
  priority?: number;
}

const STATIC_ENTRIES: SitemapEntry[] = [
  { loc: "/",            changefreq: "daily",   priority: 1.0 },
  { loc: "/products",    changefreq: "daily",   priority: 0.9 },
  { loc: "/printers",    changefreq: "daily",   priority: 0.9 },
  { loc: "/cartridges",  changefreq: "daily",   priority: 0.9 },
  { loc: "/laptops",     changefreq: "daily",   priority: 0.9 },
  { loc: "/desktops",    changefreq: "weekly",  priority: 0.8 },
  { loc: "/monitors",    changefreq: "weekly",  priority: 0.7 },
  { loc: "/photocopiers", changefreq: "weekly", priority: 0.9 },
  { loc: "/spare-parts", changefreq: "weekly",  priority: 0.8 },
  { loc: "/office-equipment", changefreq: "monthly", priority: 0.6 },
  { loc: "/catalogue",   changefreq: "monthly", priority: 0.6 },
  { loc: "/blog",        changefreq: "weekly",  priority: 0.7 },
  { loc: "/about",       changefreq: "monthly", priority: 0.5 },
];

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function renderXml(entries: SitemapEntry[]): string {
  const urls = entries
    .map((e) => {
      const parts = [`    <loc>${escapeXml(absoluteUrl(e.loc))}</loc>`];
      if (e.lastmod) parts.push(`    <lastmod>${e.lastmod}</lastmod>`);
      if (e.changefreq) parts.push(`    <changefreq>${e.changefreq}</changefreq>`);
      if (e.priority !== undefined) parts.push(`    <priority>${e.priority.toFixed(1)}</priority>`);
      return `  <url>\n${parts.join("\n")}\n  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

async function safeFetch<T>(path: string, params?: Record<string, string | number>): Promise<T | null> {
  try {
    return await serverFetch<T>(path, { searchParams: params });
  } catch {
    return null;
  }
}

export async function loader() {
  const [productsRes, postsRes, categoriesRes] = await Promise.all([
    safeFetch<PaginatedResponse<Product>>("/products", { limit: 1000, active: "true" }),
    safeFetch<Post[]>("/posts", {}),
    safeFetch<Category[]>("/categories", { limit: 100 }),
  ]);

  const entries: SitemapEntry[] = [...STATIC_ENTRIES];

  for (const category of categoriesRes ?? []) {
    if (["laptops", "desktops", "monitors", "printers", "cartridges", "photocopiers", "spare-parts", "office-equipment"].includes(category.slug)) continue;
    entries.push({
      loc: `/products?category=${encodeURIComponent(category.slug)}`,
      changefreq: "weekly",
      priority: 0.7,
    });
  }

  for (const product of productsRes?.data ?? []) {
    entries.push({
      loc: `/products/${product.slug}`,
      lastmod: product.updatedAt?.slice(0, 10),
      changefreq: "weekly",
      priority: 0.8,
    });
  }

  for (const post of postsRes ?? []) {
    entries.push({
      loc: `/blog/${post.slug}`,
      lastmod: (post.publishedAt ?? post.updatedAt)?.slice(0, 10),
      changefreq: "monthly",
      priority: 0.6,
    });
  }

  const xml = renderXml(entries);
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
