import { noindexMeta } from "~/lib/seo";

export const meta = noindexMeta("Search — Blacktoner");

export default function SearchPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-slate-900">Search</h1>
      <p className="text-slate-500 mt-2">Coming in the next build tier.</p>
    </div>
  );
}
