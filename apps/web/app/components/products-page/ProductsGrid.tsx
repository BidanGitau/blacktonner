import { ProductCard } from "~/components/product/ProductCard";
import type { Product } from "~/types";

export function ProductsGrid({
  products,
  isLoading,
  isFetching = false,
  page = 1,
  totalPages = 1,
  onPageChange,
  onClearAll,
}: {
  products: Product[];
  isLoading: boolean;
  isFetching?: boolean;
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  onClearAll: () => void;
}) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="h-80 animate-pulse rounded-2xl border border-slate-100 bg-white"
          />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="mb-2 text-2xl font-bold text-slate-300">No products found</p>
        <p className="text-sm text-slate-500">
          Try adjusting your filters or category.
        </p>
        <button onClick={onClearAll} className="mt-4 text-sm text-blue-600 hover:underline">
          Clear all filters
        </button>
      </div>
    );
  }

  return (
    <div>
      <div
        className={`grid grid-cols-2 gap-4 transition-opacity md:grid-cols-3 xl:grid-cols-4 ${isFetching ? "opacity-60" : ""}`}
      >
        {products.map((product, i) => (
          <ProductCard key={product.id} product={product} index={i} />
        ))}
      </div>
      {totalPages > 1 && onPageChange && (
        <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-3">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="h-10 rounded-xl border border-stone-200 bg-white px-4 text-sm font-medium disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm text-black/60">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="h-10 rounded-xl border border-stone-200 bg-white px-4 text-sm font-medium disabled:opacity-40"
          >
            Next
          </button>
        </nav>
      )}
    </div>
  );
}
