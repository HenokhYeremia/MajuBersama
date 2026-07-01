import { apiRequest } from "../lib/api";
import type { DbGalleryItem, GalleryFormValues } from "../types/catalog";

export const galleryCategories = [
  "Toko",
  "Produk",
  "Proyek",
  "Renovasi",
  "Lainnya",
] as const;

export async function getGalleryItems() {
  return apiRequest<DbGalleryItem[]>("gallery");
}

export async function createGalleryItem(values: GalleryFormValues) {
  return apiRequest<DbGalleryItem>("gallery", { method: "POST", body: toGalleryPayload(values) });
}

export async function updateGalleryItem(id: string, values: GalleryFormValues) {
  return apiRequest<DbGalleryItem>("gallery", { method: "PUT", body: { id, values: toGalleryPayload(values) } });
}

export async function deleteGalleryItem(id: string) {
  return apiRequest<null>("gallery", { method: "DELETE", body: { id } });
}

function toGalleryPayload(values: GalleryFormValues) {
  return {
    title: values.title.trim(),
    category: values.category,
    description: values.description.trim() || null,
    image_url: values.image_url.trim() || null,
  };
}

export type GalleryResult = DbGalleryItem[];
