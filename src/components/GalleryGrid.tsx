import { ImageIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { LoadingSkeleton } from "./LoadingSkeleton";
import { useGallery } from "../hooks/useGallery";
import { galleryCategories } from "../services/galleryService";

type GalleryGridProps = {
  limit?: number;
  showFilter?: boolean;
};

export function GalleryGrid({ limit, showFilter = true }: GalleryGridProps) {
  const [activeCategory, setActiveCategory] = useState("Semua");
  const { items, loading, error } = useGallery();

  const filteredItems = useMemo(() => {
    const byCategory =
      activeCategory === "Semua"
        ? items
        : items.filter((item) => item.category === activeCategory);

    return typeof limit === "number" ? byCategory.slice(0, limit) : byCategory;
  }, [activeCategory, items, limit]);

  if (loading) {
    return <LoadingSkeleton count={3} className="h-72" />;
  }

  if (error) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-6 text-center">
        <p className="font-black text-red-800">Galeri belum bisa dimuat.</p>
        <p className="mt-2 text-sm leading-6 text-red-700">{error}</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-neutral-300 bg-white p-8 text-center">
        <ImageIcon className="mx-auto text-brand-green" size={34} aria-hidden="true" />
        <p className="mt-3 font-black text-brand-ink">Galeri belum tersedia.</p>
        <p className="mt-2 text-sm text-neutral-600">
          Tambahkan foto toko, produk, atau proyek dari dashboard admin.
        </p>
      </div>
    );
  }

  return (
    <div>
      {showFilter ? (
        <div className="mb-6 flex flex-wrap gap-2">
          {["Semua", ...galleryCategories].map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`min-h-10 rounded-md px-4 py-2 text-sm font-black transition ${
                activeCategory === category
                  ? "bg-brand-green text-white"
                  : "border border-neutral-200 bg-white text-brand-ink hover:bg-brand-mist"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      ) : null}

      {filteredItems.length === 0 ? (
        <div className="rounded-md border border-dashed border-neutral-300 bg-white p-8 text-center">
          <p className="font-black text-brand-ink">Tidak ada foto pada kategori ini.</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-md border border-neutral-200 bg-white shadow-sm"
            >
              <div className="aspect-[4/3] bg-brand-mist">
                <img
                  src={item.image_url || "/images/gallery-storefront.svg"}
                  alt={item.title}
                  className="h-full w-full object-cover"
                  width="720"
                  height="540"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="p-5">
                <p className="text-xs font-black uppercase tracking-[0.12em] text-brand-leaf">
                  {item.category ?? "Lainnya"}
                </p>
                <h3 className="mt-2 text-lg font-black text-brand-ink">{item.title}</h3>
                {item.description ? (
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-neutral-600">
                    {item.description}
                  </p>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
