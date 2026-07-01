import { Header } from "../components/Header";
import { GalleryGrid } from "../components/GalleryGrid";

export function GalleryPage() {
  return (
    <div className="min-h-screen bg-brand-mist text-brand-ink">
      <Header />
      <main className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-9 max-w-3xl">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.12em] text-brand-leaf">
            Galeri
          </p>
          <h1 className="text-3xl font-black text-brand-ink sm:text-4xl">
            Foto toko, produk, proyek, dan renovasi.
          </h1>
          <p className="mt-4 text-base leading-7 text-neutral-700 sm:text-lg">
            Kumpulan dokumentasi TB Maju Bersama untuk membantu pelanggan melihat
            tampilan toko, material, display produk, dan hasil pekerjaan pelanggan.
          </p>
        </div>
        <GalleryGrid />
      </main>
    </div>
  );
}
