import { BrandGrid } from "../components/BrandGrid";
import { Header } from "../components/Header";

export function BrandsPage() {
  return (
    <div className="min-h-screen bg-brand-mist text-brand-ink">
      <Header />
      <main className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-9 max-w-3xl">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.12em] text-brand-leaf">
            Brand & Supplier
          </p>
          <h1 className="text-3xl font-black text-brand-ink sm:text-4xl">
            Brand dan supplier yang tersedia.
          </h1>
          <p className="mt-4 text-base leading-7 text-neutral-700 sm:text-lg">
            Lihat daftar brand produk dan supplier partner yang membantu TB Maju
            Bersama menyediakan kebutuhan bahan bangunan dan perlengkapan rumah.
          </p>
        </div>
        <BrandGrid />
      </main>
    </div>
  );
}
