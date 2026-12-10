import { useEffect } from "react";
import { googleMapsUrl, instagramUrl, storeAddress } from "../data/catalog";

type SeoProps = {
  title: string;
  description: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
  structuredData?: Record<string, unknown>;
};

const siteName = "TB Maju Bersama";
const defaultSiteUrl = "https://tb-maju-bersama.vercel.app";
const siteUrl = (import.meta.env.VITE_SITE_URL as string | undefined) ?? defaultSiteUrl;
const defaultImage = "/images/hero-store.svg";

export const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "HardwareStore",
  name: "TB Maju Bersama",
  description:
    "Toko bahan bangunan di Kecomberan, Talun, Kabupaten Cirebon untuk cat, pipa, alat listrik, hardware, dan kebutuhan konstruksi.",
  image: `${siteUrl}/images/tb-maju-bersama-instagram.jpg`,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Jl. Sultan Ageng Tirtayasa, Kecomberan",
    addressLocality: "Talun, Kabupaten Cirebon",
    addressRegion: "Jawa Barat",
    postalCode: "45171",
    addressCountry: "ID",
  },
  telephone: "+62 813-6479-9131",
  hasMap: googleMapsUrl,
  sameAs: [instagramUrl],
  areaServed: storeAddress,
  url: siteUrl,
};

export function Seo({
  title,
  description,
  path = "/",
  image = defaultImage,
  noIndex = false,
  structuredData = localBusinessSchema,
}: SeoProps) {
  useEffect(() => {
    const canonicalUrl = new URL(path, siteUrl).toString();
    const imageUrl = new URL(image, siteUrl).toString();

    document.title = title;
    setMeta("description", description);
    setMeta("robots", noIndex ? "noindex,nofollow" : "index,follow");

    setLink("canonical", canonicalUrl);

    setProperty("og:type", "website");
    setProperty("og:site_name", siteName);
    setProperty("og:title", title);
    setProperty("og:description", description);
    setProperty("og:url", canonicalUrl);
    setProperty("og:image", imageUrl);

    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", title);
    setMeta("twitter:description", description);
    setMeta("twitter:image", imageUrl);

    setJsonLd(structuredData);
  }, [description, image, noIndex, path, structuredData, title]);

  return null;
}

function setMeta(name: string, content: string) {
  const element = getOrCreateMeta("name", name);
  element.setAttribute("content", content);
}

function setProperty(property: string, content: string) {
  const element = getOrCreateMeta("property", property);
  element.setAttribute("content", content);
}

function getOrCreateMeta(attribute: "name" | "property", value: string) {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${value}"]`,
  );

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, value);
    document.head.appendChild(element);
  }

  return element;
}

function setLink(rel: string, href: string) {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);

  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", rel);
    document.head.appendChild(element);
  }

  element.setAttribute("href", href);
}

function setJsonLd(data: Record<string, unknown>) {
  let element = document.head.querySelector<HTMLScriptElement>(
    'script[type="application/ld+json"][data-seo="local-business"]',
  );

  if (!element) {
    element = document.createElement("script");
    element.setAttribute("type", "application/ld+json");
    element.setAttribute("data-seo", "local-business");
    document.head.appendChild(element);
  }

  element.textContent = JSON.stringify(data);
}
