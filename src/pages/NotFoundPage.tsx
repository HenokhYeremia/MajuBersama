import { CtaButton } from "../components/CtaButton";
import { Header } from "../components/Header";

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-brand-mist text-brand-ink">
      <Header />
      <main className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-7xl place-items-center px-4 py-12 sm:px-6 lg:px-8">
        <section className="w-full max-w-xl rounded-md border border-neutral-200 bg-white p-6 text-center shadow-sm sm:p-8">
          <p className="text-sm font-black uppercase tracking-[0.12em] text-brand-leaf">
            404
          </p>
          <h1 className="mt-3 text-3xl font-black text-brand-ink sm:text-4xl">
            Halaman tidak ditemukan.
          </h1>
          <p className="mt-4 leading-7 text-neutral-700">
            Rute yang dibuka tidak tersedia. Gunakan menu navigasi atau kembali ke
            halaman utama.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <CtaButton href="/" variant="dark">
              Beranda
            </CtaButton>
            <CtaButton href="/#produk" variant="secondary">
              Lihat Produk
            </CtaButton>
          </div>
        </section>
      </main>
    </div>
  );
}
