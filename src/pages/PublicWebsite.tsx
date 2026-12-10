import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { BrandGrid } from "../components/BrandGrid";
import { CtaButton } from "../components/CtaButton";
import { GalleryGrid } from "../components/GalleryGrid";
import { Header } from "../components/Header";
import { ProductCatalog } from "../components/ProductCatalog";
import { Section } from "../components/Section";
import { TestimonialGrid } from "../components/TestimonialGrid";
import { useStoreProfile } from "../hooks/useStoreProfile";
import {
  categories,
  instagramHandle,
  instagramUrl,
  storeHighlights,
} from "../data/catalog";

export function PublicWebsite() {
  const profile = useStoreProfile();
  const whatsappLink = `https://wa.me/${profile.whatsapp_number}?text=${encodeURIComponent(`Halo ${profile.store_name}, saya ingin bertanya produk.`)}`;
  const whatsappDisplay = profile.whatsapp_number.replace(/^62/, "0");
  return (
    <div className="min-h-screen bg-white text-brand-ink">
      <Header />

      <main>
        <section className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-brand-green">
          <img
            src="/images/hero-store.svg"
            alt="Ilustrasi toko bahan bangunan TB Maju Bersama"
            className="absolute inset-0 h-full w-full object-cover"
            width="1600"
            height="1000"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/25" />
          <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-7xl items-center px-4 py-16 sm:px-6 lg:px-8">
            <div className="max-w-3xl text-white">
              <p className="mb-4 inline-flex rounded bg-brand-yellow px-3 py-1 text-sm font-black uppercase tracking-[0.12em] text-brand-ink">
                {profile.tagline}
              </p>
              <h1 className="text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
                {profile.store_name}
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-white/90 sm:text-xl">
                Pilihan material bangunan, alat listrik, cat, pipa, hardware, dan
                perlengkapan rumah untuk proyek renovasi maupun konstruksi harian.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <CtaButton
                  href={whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="gap-2"
                >
                  <MessageCircle size={19} aria-hidden="true" />
                  Hubungi WhatsApp
                </CtaButton>
                <CtaButton href="#produk" variant="secondary">
                  Lihat Produk
                </CtaButton>
                <CtaButton
                  href={profile.google_maps_url}
                  target="_blank"
                  rel="noreferrer"
                  variant="secondary"
                  className="gap-2"
                >
                  <MapPin size={18} aria-hidden="true" />
                  Petunjuk Lokasi
                </CtaButton>
              </div>
              <div className="mt-10 grid gap-3 text-sm font-bold text-white/90 sm:grid-cols-3">
                {["Material lengkap", "Harga bersaing", "Respon cepat"].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="text-brand-yellow" size={18} aria-hidden="true" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <Section
          id="tentang"
          eyebrow="Tentang Toko"
          title="Partner belanja material untuk rumah, toko, dan proyek kecil."
          description="TB Maju Bersama melayani kebutuhan bahan bangunan dan perlengkapan teknis sehari-hari dengan pendekatan yang praktis: stok yang relevan, bantuan memilih produk, dan pemesanan mudah lewat WhatsApp."
          className="bg-white"
        >
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ["Produk utama", "Cat, semen, pipa, kabel, perkakas, dan hardware."],
                ["Layanan", "Konsultasi ukuran, cek stok, dan pemesanan cepat."],
                ["Pelanggan", "Pemilik rumah, tukang, mandor, kontraktor lokal, dan UMKM."],
                ["Area layanan", "Pengambilan di toko dan koordinasi pengiriman lokal."],
              ].map(([title, description]) => (
                <div key={title} className="rounded-md border border-neutral-200 bg-brand-mist p-5">
                  <h3 className="text-lg font-black text-brand-green">{title}</h3>
                  <p className="mt-2 leading-7 text-neutral-700">{description}</p>
                </div>
              ))}
            </div>
            <div className="relative overflow-hidden rounded-md border border-neutral-200 shadow-soft">
              <img
                src="/images/about-store.svg"
                alt="Rak barang dan pelayanan toko bahan bangunan"
                className="h-full w-full object-cover"
                width="900"
                height="700"
                loading="lazy"
                decoding="async"
              />
              <a
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-md bg-white/95 p-3 shadow-lg backdrop-blur transition hover:bg-white"
              >
                <img
                  src="/images/tb-maju-bersama-instagram.jpg"
                  alt="Foto profil Instagram TB Maju Bersama"
                  className="h-12 w-12 rounded-md object-cover"
                  width="48"
                  height="48"
                  loading="lazy"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-black text-brand-ink">Instagram resmi</span>
                  <span className="block truncate text-sm text-neutral-600">{instagramHandle}</span>
                </span>
                <Instagram className="text-brand-green" size={22} aria-hidden="true" />
              </a>
            </div>
          </div>
        </Section>

        <Section
          id="kategori"
          eyebrow="Kategori Produk"
          title="Kebutuhan bangunan dan rumah dalam satu tempat."
          description="Kategori dibuat ringkas agar pelanggan mudah menemukan jenis produk sebelum menghubungi toko."
          className="bg-brand-mist"
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <article
                  key={category.id}
                  className="rounded-md border border-neutral-200 bg-white p-6 shadow-sm"
                >
                  <div className="mb-5 grid h-12 w-12 place-items-center rounded-md bg-brand-green text-brand-yellow">
                    <Icon size={25} aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-black text-brand-ink">{category.name}</h3>
                  <p className="mt-3 leading-7 text-neutral-700">{category.description}</p>
                </article>
              );
            })}
          </div>
        </Section>

        <Section
          id="produk"
          eyebrow="Produk Unggulan"
          title="Katalog digital dengan pencarian dan filter kategori."
          description="Harga bersifat contoh dan dapat berubah mengikuti stok. Hubungi WhatsApp untuk konfirmasi ketersediaan dan rekomendasi produk."
          className="bg-white"
        >
          <ProductCatalog />
        </Section>

        <Section
          id="galeri"
          eyebrow="Galeri"
          title="Foto toko, display produk, dan proyek pelanggan."
          description="Galeri membantu pelanggan melihat suasana toko, material yang tersedia, dan dokumentasi proyek atau renovasi."
          className="bg-brand-mist"
        >
          <GalleryGrid limit={3} showFilter={false} />
          <div className="mt-7">
            <CtaButton href="/gallery" variant="dark">
              Lihat Semua Galeri
            </CtaButton>
          </div>
        </Section>

        <Section
          id="brand"
          eyebrow="Brand & Supplier"
          title="Brand dan supplier yang tersedia."
          description="Kehadiran brand dan supplier membantu pelanggan mengenali pilihan produk yang umum tersedia untuk kebutuhan proyek dan renovasi."
          className="bg-white"
        >
          <BrandGrid limit={4} showSearch={false} />
          <div className="mt-7">
            <CtaButton href="/brands" variant="dark">
              Lihat Semua Brand
            </CtaButton>
          </div>
        </Section>

        <Section
          eyebrow="Keunggulan"
          title="Kenapa belanja di TB Maju Bersama?"
          description="Website ini dirancang untuk memudahkan pelanggan melihat profil toko, mencari produk, lalu langsung mengirim pertanyaan lewat WhatsApp."
          className="bg-white"
        >
          <div className="grid gap-5 md:grid-cols-3">
            {storeHighlights.map((highlight) => {
              const Icon = highlight.icon;
              return (
                <article key={highlight.title} className="rounded-md bg-brand-green p-6 text-white">
                  <Icon className="text-brand-yellow" size={30} aria-hidden="true" />
                  <h3 className="mt-5 text-xl font-black">{highlight.title}</h3>
                  <p className="mt-3 leading-7 text-white/85">{highlight.description}</p>
                </article>
              );
            })}
          </div>
        </Section>

        <Section
          id="testimoni"
          eyebrow="Testimoni"
          title="Ulasan pelanggan lokal."
          description="Beberapa cerita pelanggan yang berbelanja kebutuhan material, perkakas, dan perlengkapan renovasi di TB Maju Bersama."
          className="bg-brand-mist"
        >
          <TestimonialGrid limit={3} />
          <div className="mt-7">
            <CtaButton href="/testimonials" variant="dark">
              Lihat Semua Testimoni
            </CtaButton>
          </div>
        </Section>

        <Section
          id="kontak"
          eyebrow="Lokasi & Kontak"
          title="Datang ke toko atau pesan lewat WhatsApp."
          description="Temukan TB Maju Bersama di Kecomberan, Talun, Kabupaten Cirebon, atau hubungi toko untuk menanyakan produk dan stok."
          className="bg-brand-mist"
        >
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-md bg-white p-6 shadow-sm">
              <div className="space-y-5">
                <div className="flex gap-4">
                  <MapPin className="mt-1 text-brand-leaf" size={22} aria-hidden="true" />
                  <div>
                    <h3 className="font-black text-brand-ink">Alamat Toko</h3>
                    <p className="mt-1 leading-7 text-neutral-700">
                      {profile.address}
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <Phone className="mt-1 text-brand-leaf" size={22} aria-hidden="true" />
                  <div>
                    <h3 className="font-black text-brand-ink">WhatsApp</h3>
                    <p className="mt-1 leading-7 text-neutral-700">{whatsappDisplay}</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <Clock className="mt-1 text-brand-leaf" size={22} aria-hidden="true" />
                  <div>
                    <h3 className="font-black text-brand-ink">Jam Operasional</h3>
                    <p className="mt-1 leading-7 text-neutral-700">{profile.operating_hours}</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <Instagram className="mt-1 text-brand-leaf" size={22} aria-hidden="true" />
                  <div>
                    <h3 className="font-black text-brand-ink">Instagram</h3>
                    <p className="mt-1 leading-7 text-neutral-700">
                      {instagramHandle}
                    </p>
                  </div>
                </div>
              </div>
              <CtaButton
                href={whatsappLink}
                target="_blank"
                rel="noreferrer"
                variant="dark"
                className="mt-7 w-full gap-2"
              >
                <MessageCircle size={19} aria-hidden="true" />
                Hubungi WhatsApp
              </CtaButton>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border-2 border-brand-green px-5 py-2.5 text-sm font-black text-brand-green transition hover:bg-brand-mist"
              >
                <Instagram size={19} aria-hidden="true" />
                Lihat Instagram
              </a>
            </div>
            <div className="min-h-[360px] overflow-hidden rounded-md border border-neutral-200 bg-white shadow-sm">
              <iframe
                title={`Lokasi ${profile.store_name} di Google Maps`}
                src={`https://www.google.com/maps?q=${encodeURIComponent(`${profile.store_name}, ${profile.address}`)}&output=embed`}
                className="h-full min-h-[360px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
          <a
            href={profile.google_maps_url}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-sm font-black text-brand-green hover:text-brand-leaf"
          >
            Buka lokasi di Google Maps
            <ExternalLink size={16} aria-hidden="true" />
          </a>
        </Section>
      </main>

      <footer className="bg-brand-ink py-10 text-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/images/tb-maju-bersama-instagram.jpg"
                alt="Logo TB Maju Bersama"
                className="h-10 w-10 rounded-md object-cover"
                width="40"
                height="40"
                loading="lazy"
              />
              <p className="text-lg font-black text-brand-yellow">{profile.store_name}</p>
            </div>
            <p className="mt-2 text-sm text-white/70">
              {profile.tagline}. Katalog produk dan kontak WhatsApp untuk pelanggan lokal.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm font-bold text-white/75">
            <a href="#tentang" className="hover:text-brand-yellow">
              Tentang
            </a>
            <a href="#kategori" className="hover:text-brand-yellow">
              Kategori
            </a>
            <a href="#produk" className="hover:text-brand-yellow">
              Produk
            </a>
            <a href="/gallery" className="hover:text-brand-yellow">
              Galeri
            </a>
            <a href="/brands" className="hover:text-brand-yellow">
              Brand
            </a>
            <a href="/testimonials" className="hover:text-brand-yellow">
              Testimoni
            </a>
            <a href="#kontak" className="hover:text-brand-yellow">
              Kontak
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
