import { ExternalLink, Search, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { LoadingSkeleton } from "./LoadingSkeleton";
import { useBrands } from "../hooks/useBrands";

type BrandGridProps = {
  limit?: number;
  showSearch?: boolean;
};

export function BrandGrid({ limit, showSearch = true }: BrandGridProps) {
  const [query, setQuery] = useState("");
  const { items, loading, error } = useBrands();

  const brands = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filteredItems = normalizedQuery
      ? items.filter(
          (item) =>
            item.brand_name.toLowerCase().includes(normalizedQuery) ||
            item.description?.toLowerCase().includes(normalizedQuery),
        )
      : items;

    return typeof limit === "number" ? filteredItems.slice(0, limit) : filteredItems;
  }, [items, limit, query]);

  if (loading) {
    return <LoadingSkeleton count={4} className="h-52" />;
  }

  if (error) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-6 text-center">
        <p className="font-black text-red-800">Brand belum bisa dimuat.</p>
        <p className="mt-2 text-sm leading-6 text-red-700">{error}</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-neutral-300 bg-white p-8 text-center">
        <ShieldCheck className="mx-auto text-brand-green" size={34} aria-hidden="true" />
        <p className="mt-3 font-black text-brand-ink">Brand belum tersedia.</p>
        <p className="mt-2 text-sm text-neutral-600">
          Tambahkan brand atau supplier dari dashboard admin.
        </p>
      </div>
    );
  }

  return (
    <div>
      {showSearch ? (
        <label className="relative mb-6 block max-w-xl">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500"
            size={20}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari brand atau supplier"
            className="h-12 w-full rounded-md border border-neutral-200 bg-white pl-12 pr-4 text-sm font-semibold outline-none focus:border-brand-leaf"
          />
        </label>
      ) : null}

      {brands.length === 0 ? (
        <div className="rounded-md border border-dashed border-neutral-300 bg-white p-8 text-center">
          <p className="font-black text-brand-ink">Brand tidak ditemukan.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {brands.map((brand) => (
            <article
              key={brand.id}
              className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm"
            >
              <div className="grid h-20 place-items-center rounded-md bg-brand-mist p-3">
                {brand.logo_url ? (
                  <img
                    src={brand.logo_url}
                    alt={brand.brand_name}
                    className="max-h-14 max-w-full object-contain"
                    width="160"
                    height="56"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <span className="text-xl font-black text-brand-green">
                    {brand.brand_name.slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>
              <h3 className="mt-4 text-lg font-black text-brand-ink">{brand.brand_name}</h3>
              {brand.description ? (
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-neutral-600">
                  {brand.description}
                </p>
              ) : null}
              {brand.website_url ? (
                <a
                  href={brand.website_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-black text-brand-green hover:text-brand-leaf"
                >
                  Website
                  <ExternalLink size={15} aria-hidden="true" />
                </a>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
