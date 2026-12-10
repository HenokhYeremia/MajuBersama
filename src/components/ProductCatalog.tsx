import { MessageCircle, Search, ShoppingBag } from "lucide-react";
import { useMemo, useState } from "react";
import { InquiryModal } from "./InquiryModal";
import { LoadingSkeleton } from "./LoadingSkeleton";
import { useCatalog } from "../hooks/useCatalog";
import { buildInquiryMessage, buildWhatsappUrl, useInquiry } from "../hooks/useInquiry";
import { useStoreProfile } from "../hooks/useStoreProfile";
import { formatRupiah } from "../services/catalogService";

export function ProductCatalog() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const { categories, products: catalogProducts, loading, error } = useCatalog();
  const inquiry = useInquiry();
  const profile = useStoreProfile();

  const products = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return catalogProducts.filter((product) => {
      const category = categories.find((item) => item.id === product.category_id);
      const matchesCategory =
        activeCategory === "all" || product.category_id === activeCategory;
      const matchesQuery =
        !normalizedQuery ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.description?.toLowerCase().includes(normalizedQuery) ||
        category?.name.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, catalogProducts, categories, query]);

  return (
    <div>
      <div className="mb-8 grid gap-4 rounded-md border border-neutral-200 bg-white p-4 shadow-sm md:grid-cols-[1fr_auto]">
        <label className="relative block">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500"
            size={20}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari produk atau kategori"
            className="h-12 w-full rounded-md border border-neutral-200 bg-neutral-50 pl-12 pr-4 text-sm font-semibold outline-none focus:border-brand-leaf focus:bg-white"
          />
        </label>
        <select
          value={activeCategory}
          onChange={(event) => setActiveCategory(event.target.value)}
          className="h-12 rounded-md border border-neutral-200 bg-neutral-50 px-4 text-sm font-bold text-brand-ink outline-none focus:border-brand-leaf focus:bg-white"
          aria-label="Filter kategori produk"
        >
          <option value="all">Semua Kategori</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSkeleton count={3} className="h-80" />
      ) : null}

      {error && !loading ? (
        <div className="rounded-md border border-red-200 bg-red-50 p-6 text-center">
          <p className="font-black text-red-800">Katalog belum bisa dimuat.</p>
          <p className="mt-2 text-sm leading-6 text-red-700">{error}</p>
        </div>
      ) : null}

      {!loading && !error && catalogProducts.length === 0 ? (
        <div className="rounded-md border border-dashed border-neutral-300 bg-white p-8 text-center">
          <p className="font-bold text-brand-ink">Produk belum tersedia.</p>
          <p className="mt-2 text-sm text-neutral-600">
            Tambahkan produk dari dashboard admin untuk menampilkan katalog.
          </p>
        </div>
      ) : null}

      {!loading && !error && products.length > 0 ? (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => {
          const category = categories.find((item) => item.id === product.category_id);
          const isSelected = inquiry.hasItem(product.id);
          const singleProductWhatsappUrl = buildWhatsappUrl(
            buildInquiryMessage([{ id: product.id, name: product.name }], profile.store_name),
            profile.whatsapp_number,
            profile.store_name,
          );

          return (
            <article
              key={product.id}
              className="overflow-hidden rounded-md border border-neutral-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-soft"
            >
              <div className="relative aspect-[4/3] bg-brand-mist">
                <img
                  src={
                    product.image_url ||
                    getProductFallbackImage(product.name, category?.name)
                  }
                  alt={product.name}
                  className="h-full w-full object-cover"
                  width="640"
                  height="480"
                  loading="lazy"
                  decoding="async"
                />
                {product.stock_status === "available" ? (
                  <span className="absolute left-4 top-4 rounded bg-brand-yellow px-3 py-1 text-xs font-black text-brand-ink">
                    Tersedia
                  </span>
                ) : (
                  <span className="absolute left-4 top-4 rounded bg-neutral-900 px-3 py-1 text-xs font-black text-white">
                    Stok Habis
                  </span>
                )}
              </div>
              <div className="p-5">
                <p className="text-xs font-black uppercase tracking-[0.12em] text-brand-leaf">
                  {category?.name ?? "Tanpa Kategori"}
                </p>
                <h3 className="mt-2 text-lg font-black text-brand-ink">{product.name}</h3>
                {product.description ? (
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-neutral-600">
                    {product.description}
                  </p>
                ) : null}
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-neutral-100 pt-4">
                  <p className="font-black text-brand-green">
                    {product.show_price ? formatRupiah(product.price) : "Hubungi toko"}
                  </p>
                  <span className="rounded bg-neutral-100 px-3 py-1 text-xs font-bold text-neutral-700">
                    / {product.unit}
                  </span>
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => inquiry.addItem({ id: product.id, name: product.name })}
                    disabled={isSelected}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-brand-yellow px-4 py-2 text-sm font-extrabold text-brand-ink transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
                  >
                    <ShoppingBag size={17} aria-hidden="true" />
                    {isSelected ? "Sudah Dipilih" : "Tambah ke Inquiry"}
                  </button>
                  <a
                    href={singleProductWhatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-brand-green px-4 py-2 text-sm font-extrabold text-white transition hover:bg-brand-leaf"
                  >
                    <MessageCircle size={17} aria-hidden="true" />
                    Tanya via WhatsApp
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      ) : null}

      {!loading && !error && catalogProducts.length > 0 && products.length === 0 ? (
        <div className="rounded-md border border-dashed border-neutral-300 bg-white p-8 text-center">
          <p className="font-bold text-brand-ink">Produk tidak ditemukan.</p>
          <p className="mt-2 text-sm text-neutral-600">
            Coba kata kunci lain atau pilih semua kategori.
          </p>
        </div>
      ) : null}

      {inquiry.items.length > 0 ? (
        <button
          type="button"
          onClick={() => setIsInquiryOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex min-h-14 items-center gap-3 rounded-md bg-brand-green px-5 py-3 text-sm font-black text-white shadow-soft transition hover:bg-brand-leaf"
        >
          <ShoppingBag size={20} aria-hidden="true" />
          <span>Inquiry ({inquiry.items.length})</span>
        </button>
      ) : null}

      {isInquiryOpen ? (
        <InquiryModal
          items={inquiry.items}
          message={inquiry.message}
          whatsappUrl={inquiry.whatsappUrl}
          onClose={() => setIsInquiryOpen(false)}
          onRemove={inquiry.removeItem}
          onClear={inquiry.clearItems}
        />
      ) : null}
    </div>
  );
}

function getProductFallbackImage(name: string, category?: string) {
  const product = `${name} ${category ?? ""}`.toLowerCase();

  if (product.includes("kabel")) return "/images/product-cable-v2.jpg";
  if (product.includes("pipa") || product.includes("plumbing")) {
    return "/images/product-pipe-v2.jpg";
  }
  if (product.includes("cat") || product.includes("pelapis")) {
    return "/images/product-paint-v2.jpg";
  }
  if (product.includes("semen") || product.includes("material")) {
    return "/images/product-cement-v2.jpg";
  }
  if (
    product.includes("saklar") ||
    product.includes("stop kontak") ||
    product.includes("listrik")
  ) {
    return "/images/product-electrical-v2.jpg";
  }
  if (
    product.includes("engsel") ||
    product.includes("baut") ||
    product.includes("mur") ||
    product.includes("hardware")
  ) {
    return "/images/product-hardware-v2.jpg";
  }

  return "/images/product-tools-v2.jpg";
}
