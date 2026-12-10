import { Menu, MessageCircle, X } from "lucide-react";
import { useState } from "react";
import { CtaButton } from "./CtaButton";
import { useStoreProfile } from "../hooks/useStoreProfile";

const navItems = [
  ["Tentang", "/#tentang"],
  ["Kategori", "/#kategori"],
  ["Produk", "/#produk"],
  ["Galeri", "/gallery"],
  ["Brand", "/brands"],
  ["Testimoni", "/testimonials"],
  ["Kontak", "/#kontak"],
];

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const profile = useStoreProfile();
  const whatsappHref = `https://wa.me/${profile.whatsapp_number}?text=${encodeURIComponent(`Halo ${profile.store_name}, saya ingin bertanya produk.`)}`;

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a href="/" className="flex items-center gap-3" aria-label={profile.store_name}>
          <img
            src="/images/tb-maju-bersama-instagram.jpg"
            alt="Logo TB Maju Bersama"
            className="h-10 w-10 rounded-md object-cover"
            width="40"
            height="40"
          />
          <span className="leading-tight">
            <span className="block text-sm font-black text-brand-ink sm:text-base">
              {profile.store_name.replace(/^TB\s*/i, "")}
            </span>
            <span className="block text-xs font-semibold text-neutral-600">
              Bahan Bangunan
            </span>
          </span>
        </a>
        <nav className="hidden items-center gap-5 text-sm font-bold text-neutral-700 lg:flex xl:gap-7">
          {navItems.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="rounded-sm hover:text-brand-leaf focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-green"
            >
              {label}
            </a>
          ))}
        </nav>
        <CtaButton
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          variant="dark"
          className="hidden gap-2 xl:inline-flex"
        >
          <MessageCircle size={18} aria-hidden="true" />
          Hubungi WhatsApp
        </CtaButton>
        <button
          type="button"
          onClick={() => setIsMenuOpen((current) => !current)}
          className="grid h-11 w-11 place-items-center rounded-md border border-neutral-200 text-brand-ink transition hover:bg-brand-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green lg:hidden"
          aria-label={isMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
        >
          {isMenuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </div>
      {isMenuOpen ? (
        <div id="mobile-navigation" className="border-t border-neutral-200 bg-white lg:hidden">
          <nav className="mx-auto grid w-full max-w-7xl gap-1 px-4 py-3 text-sm font-bold text-neutral-700 sm:px-6">
            {navItems.map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => setIsMenuOpen(false)}
                className="rounded-md px-3 py-3 hover:bg-brand-mist hover:text-brand-leaf focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
              >
                {label}
              </a>
            ))}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              onClick={() => setIsMenuOpen(false)}
              className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-brand-green px-4 py-2 text-sm font-extrabold text-white transition hover:bg-brand-leaf focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
            >
              <MessageCircle size={18} aria-hidden="true" />
              Hubungi WhatsApp
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
