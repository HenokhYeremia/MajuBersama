import {
  Bolt,
  Brush,
  Hammer,
  Home,
  PaintBucket,
  Pipette,
  Plug,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type Category = {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
};

export type Product = {
  id: number;
  name: string;
  categoryId: string;
  price: string;
  unit: string;
  image: string;
  badge?: string;
};

export const whatsappNumber = "6281364799131";
export const whatsappDisplay = "0813-6479-9131";
export const instagramUrl = "https://www.instagram.com/tbmajubersama1/";
export const instagramHandle = "@tbmajubersama1";
export const googleMapsUrl = "https://maps.app.goo.gl/HeJ6gnPbFX4jAovn9";
export const storeAddress =
  "Jl. Sultan Ageng Tirtayasa, Kecomberan, Kec. Talun, Kabupaten Cirebon, Jawa Barat 45171";

export const categories: Category[] = [
  {
    id: "cat",
    name: "Cat & Finishing",
    description: "Cat tembok, cat kayu, kuas, roller, thinner, dan perlengkapan finishing.",
    icon: PaintBucket,
  },
  {
    id: "listrik",
    name: "Alat Listrik",
    description: "Kabel, stop kontak, lampu, MCB, saklar, dan kebutuhan instalasi.",
    icon: Plug,
  },
  {
    id: "pipa",
    name: "Pipa & Plumbing",
    description: "Pipa PVC, sambungan, lem pipa, keran, selang, dan perlengkapan air.",
    icon: Pipette,
  },
  {
    id: "bangunan",
    name: "Bahan Bangunan",
    description: "Semen, pasir, bata ringan, besi, papan, dan material konstruksi.",
    icon: Home,
  },
  {
    id: "hardware",
    name: "Hardware",
    description: "Sekrup, engsel, kunci, paku, baut, mur, dan aksesoris bangunan.",
    icon: Wrench,
  },
  {
    id: "perkakas",
    name: "Perkakas",
    description: "Palu, obeng, tang, meteran, bor, gerinda, dan alat kerja harian.",
    icon: Hammer,
  },
];

export const featuredProducts: Product[] = [
  {
    id: 1,
    name: "Cat Tembok Interior 5 Kg",
    categoryId: "cat",
    price: "Mulai Rp85.000",
    unit: "pail",
    image: "/images/product-paint-v2.jpg",
    badge: "Favorit",
  },
  {
    id: 2,
    name: "Pipa PVC AW 1/2 Inch",
    categoryId: "pipa",
    price: "Mulai Rp23.000",
    unit: "batang",
    image: "/images/product-pipe-v2.jpg",
  },
  {
    id: 3,
    name: "Kabel NYA 1.5 mm",
    categoryId: "listrik",
    price: "Hubungi toko",
    unit: "roll",
    image: "/images/product-cable-v2.jpg",
  },
  {
    id: 4,
    name: "Semen Portland 40 Kg",
    categoryId: "bangunan",
    price: "Harga harian",
    unit: "sak",
    image: "/images/product-cement-v2.jpg",
    badge: "Stok Cepat",
  },
  {
    id: 5,
    name: "Set Obeng Kombinasi",
    categoryId: "perkakas",
    price: "Mulai Rp45.000",
    unit: "set",
    image: "/images/product-tools-v2.jpg",
  },
  {
    id: 6,
    name: "Engsel Pintu Stainless",
    categoryId: "hardware",
    price: "Mulai Rp18.000",
    unit: "pasang",
    image: "/images/product-hardware-v2.jpg",
  },
];

export const storeHighlights = [
  {
    title: "Kebutuhan Lengkap",
    description: "Dari bahan bangunan utama sampai perlengkapan kecil tersedia untuk proyek rumah dan renovasi.",
    icon: ShieldCheck,
  },
  {
    title: "Harga Bersaing",
    description: "Pilihan produk ekonomis sampai premium dengan rekomendasi sesuai kebutuhan.",
    icon: Bolt,
  },
  {
    title: "Bisa Konsultasi",
    description: "Tim toko membantu mencarikan ukuran, tipe, dan jumlah barang yang tepat.",
    icon: Brush,
  },
];

export const galleryImages = [
  {
    src: "/images/gallery-storefront.svg",
    alt: "Tampak depan toko TB Maju Bersama",
  },
  {
    src: "/images/gallery-shelves.svg",
    alt: "Rak produk bahan bangunan",
  },
  {
    src: "/images/gallery-tools.svg",
    alt: "Area perlengkapan perkakas dan hardware",
  },
];
