import { useState, useEffect } from "react";
import { useLoaderData, type MetaFunction } from "react-router";
import { AnnouncementBar } from "~/components/home/AnnouncementBar";
import { HomeCatalogueCTA } from "~/components/home/HomeCatalogueCTA";
import { HomeCategoriesSection } from "~/components/home/HomeCategoriesSection";
import { HomeFeaturedSection } from "~/components/home/HomeFeaturedSection";
import { HeroSection } from "~/components/home/HeroSection";
import { HomeTrustSection } from "~/components/home/HomeTrustSection";
import { CATEGORIES } from "~/components/home/home-data";
import { useProducts, type ProductList } from "~/lib/queries/products";
import { serverFetch } from "~/lib/server-api";
import { usePosts } from "~/lib/queries";
import { HomeBlogSection } from "~/components/home/HomeBlogSection";
import type { Post } from "~/types";
import { organizationLd, pageMeta } from "~/lib/seo";

export const meta: MetaFunction = () =>
  pageMeta({
    title: "Blacktoner — Computers, Toners, Photocopiers & Printers in Kenya",
    description:
      "Laptops, desktops, monitors, toners, photocopiers, printers and copier spare parts — HP, Kyocera, Ricoh, Konica Minolta and Epson at the best prices in Kenya. Delivery across Kenya.",
    path: "/",
    extra: organizationLd(),
  });

const HOT = { badge: "Hot Deal", limit: 3, active: true };
const BEST = { badge: "Best Seller", limit: 3, active: true };
const FEATURED = { featured: true, limit: 8, active: true };

async function fetchList(params: Record<string, string | number | boolean>) {
  try {
    return await serverFetch<ProductList>("/products", {
      searchParams: Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])),
    });
  } catch {
    return undefined;
  }
}

// Render products on the server so slow clients get real content in the first
// HTML response instead of waiting for JS -> API -> render.
export async function loader() {
  const [hot, best, featured, posts] = await Promise.all([
    fetchList(HOT),
    fetchList(BEST),
    fetchList(FEATURED),
    serverFetch<Post[]>("/posts", { searchParams: { limit: 3 } }).catch(() => undefined),
  ]);
  return { hot, best, featured, posts };
}

export function headers() {
  return { "Cache-Control": "public, max-age=30, s-maxage=60, stale-while-revalidate=300" };
}

export default function Home() {
  const initial = useLoaderData<typeof loader>();
  const [slide, setSlide] = useState(0);
  const [catIndex, setCatIndex] = useState(0);

  const { data: hotDealsData }    = useProducts(HOT, { initialData: initial.hot });
  const { data: bestSellersData } = useProducts(BEST, { initialData: initial.best });
  const { data: featuredData }    = useProducts(FEATURED, { initialData: initial.featured });

  const hotDeals = hotDealsData?.data ?? [];
  const bestSellers = bestSellersData?.data ?? [];
  const featured = featuredData?.data ?? [];

  const { data: latestPosts } = usePosts({ limit: 3 }, initial.posts);

  const heroSlides = [...hotDeals, ...bestSellers].slice(0, 6);

  useEffect(() => {
    const t = setInterval(() => setCatIndex((c) => (c + 1) % CATEGORIES.length), 2500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!heroSlides.length) return;
    const t = setInterval(() => setSlide((s) => (s + 1) % heroSlides.length), 4000);
    return () => clearInterval(t);
  }, [heroSlides.length]);

  return (
    <div className="flex flex-col bg-white">
      <AnnouncementBar />
      <HeroSection
        heroSlides={heroSlides}
        slide={slide}
        catIndex={catIndex}
        onPrev={() => setSlide((s) => (s - 1 + heroSlides.length) % heroSlides.length)}
        onNext={() => setSlide((s) => (s + 1) % heroSlides.length)}
      />
      <HomeCategoriesSection />
      <HomeFeaturedSection featured={featured} />
      <HomeBlogSection posts={latestPosts ?? []} />
      <HomeCatalogueCTA />
      <HomeTrustSection />
    </div>
  );
}
