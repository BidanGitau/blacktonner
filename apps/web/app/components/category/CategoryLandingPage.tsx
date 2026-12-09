import { useMemo, useState } from "react";
import { Link } from "react-router";
import { ChevronRight } from "lucide-react";

import { ProductCard } from "~/components/product/ProductCard";
import { useProducts } from "~/lib/queries";
import { getUniqueBrands } from "~/components/products-page/products-page-utils";

export interface CategoryHighlight {
  title: string;
  body: string;
}

export interface CategoryLandingPageProps {
  slug: string;
  name: string;
  tagline: string;
  intro: string;
  highlights: CategoryHighlight[];
  faqs?: { question: string; answer: string }[];
}

export function CategoryLandingPage({
  slug,
  name,
  tagline,
  intro,
  highlights,
  faqs,
}: CategoryLandingPageProps) {
  const { data, isLoading } = useProducts({ category: slug, limit: 24, active: true });
  const products = data?.data ?? [];

  const [brand, setBrand] = useState<string>("");
  const brands = useMemo(() => getUniqueBrands(products), [products]);

  const visible = useMemo(
    () => (brand ? products.filter((p) => p.brand === brand) : products),
    [products, brand],
  );

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="border-b border-stone-200 bg-stone-50">
        <div className="container mx-auto px-4 py-12 lg:px-6 lg:py-16">
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-black/50">
            <Link to="/" className="hover:text-black">Home</Link>
            <ChevronRight className="h-3 w-3 text-black/30" />
            <span className="text-black">{name}</span>
          </nav>

          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-black/40">
            — {tagline} —
          </p>
          <h1
            className="text-4xl font-black uppercase leading-[1.05] tracking-tight text-black md:text-5xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {name} in Kenya
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-black/60">
            {intro}
          </p>
        </div>
      </section>

      {/* Highlights */}
      {highlights.length > 0 && (
        <section className="border-b border-stone-200">
          <div className="container mx-auto grid grid-cols-1 gap-px bg-stone-200 px-0 md:grid-cols-3">
            {highlights.map((h) => (
              <div key={h.title} className="bg-white p-6 lg:p-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/40">
                  — Why Blacktoner —
                </p>
                <h2 className="mt-3 text-lg font-black uppercase tracking-tight text-black">
                  {h.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-black/60">{h.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Product grid */}
      <section className="container mx-auto px-4 py-12 lg:px-6 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-200 pb-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/40">
              — Shop —
            </p>
            <h2
              className="mt-2 text-2xl font-black uppercase tracking-tight text-black md:text-3xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              All {name}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setBrand("")}
              className={`h-9 px-3 text-[10px] font-bold uppercase tracking-[0.18em] transition-colors ${
                brand === ""
                  ? "bg-black text-white"
                  : "border border-black/15 text-black/65 hover:border-black hover:text-black"
              }`}
            >
              All Brands
            </button>
            {brands.map((b) => (
              <button
                key={b}
                onClick={() => setBrand(b)}
                className={`h-9 px-3 text-[10px] font-bold uppercase tracking-[0.18em] transition-colors ${
                  brand === b
                    ? "bg-black text-white"
                    : "border border-black/15 text-black/65 hover:border-black hover:text-black"
                }`}
              >
                {b}
              </button>
            ))}
            <Link
              to={`/products?category=${slug}`}
              className="ml-1 h-9 px-3 inline-flex items-center text-[10px] font-bold uppercase tracking-[0.18em] text-black/55 hover:text-black"
            >
              Advanced Filters →
            </Link>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-3 xl:grid-cols-4">
          {isLoading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse bg-stone-100" />
            ))
          ) : visible.length === 0 ? (
            <div className="col-span-full py-16 text-center">
              <p className="text-sm font-medium text-black/55">
                No {name.toLowerCase()} match your filter right now.
              </p>
              <button
                onClick={() => setBrand("")}
                className="mt-3 text-[11px] font-bold uppercase tracking-[0.18em] text-black hover:underline"
              >
                Clear filter
              </button>
            </div>
          ) : (
            visible.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)
          )}
        </div>
      </section>

      {/* FAQ */}
      {faqs && faqs.length > 0 && (
        <section className="border-t border-stone-200 bg-stone-50">
          <div className="container mx-auto px-4 py-12 lg:px-6 lg:py-16">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/40">
              — Frequently Asked —
            </p>
            <h2
              className="mt-2 text-2xl font-black uppercase tracking-tight text-black md:text-3xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {name} Buyer Questions
            </h2>

            <div className="mt-8 divide-y divide-stone-200 border-y border-stone-200 bg-white">
              {faqs.map((f) => (
                <details key={f.question} className="group">
                  <summary className="flex cursor-pointer items-center justify-between px-5 py-4 text-sm font-bold uppercase tracking-tight text-black">
                    {f.question}
                    <ChevronRight className="h-4 w-4 text-black/40 transition-transform group-open:rotate-90" />
                  </summary>
                  <div className="px-5 pb-5 text-sm leading-relaxed text-black/65">
                    {f.answer}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
