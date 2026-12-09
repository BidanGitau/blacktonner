import { memo } from "react";
import { ArrowRight, Clock } from "lucide-react";
import { Link } from "react-router";

import { POST_CATEGORY_LABELS, type Post } from "~/types";

function HomeBlogSectionImpl({ posts }: { posts: Post[] }) {
  if (posts.length === 0) return null;
  return (
    <section className="border-t border-stone-200 bg-white px-4 py-12 sm:py-16">
      <div className="container mx-auto lg:px-2">
        <div className="mb-8 flex items-end justify-between sm:mb-10">
          <div>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-black/40">— From The Blog —</p>
            <h2
              className="text-2xl font-black uppercase tracking-tight text-black sm:text-3xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Guides &amp; How-Tos
            </h2>
          </div>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 border-b border-black/30 pb-0.5 text-[11px] font-bold uppercase tracking-[0.2em] text-black transition-colors hover:border-black"
          >
            All Articles <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {posts.map((post) => (
            <Link key={post.id} to={`/blog/${post.slug}`} className="group flex flex-col">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-stone-50 ring-1 ring-black/5">
                {post.coverImage && (
                  <img
                    src={post.coverImage}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain p-4 mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </div>
              <div className="mt-4 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.18em] text-black/40">
                <span>{POST_CATEGORY_LABELS[post.category]}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {post.readMinutes} min
                </span>
              </div>
              <h3 className="mt-2 text-lg font-extrabold leading-snug text-black group-hover:underline">{post.title}</h3>
              <p className="mt-2 line-clamp-2 text-sm text-black/60">{post.excerpt}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export const HomeBlogSection = memo(HomeBlogSectionImpl);
