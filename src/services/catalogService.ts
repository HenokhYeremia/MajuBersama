import { apiRequest } from "../lib/api";
import type {
  CategoryFormValues,
  DbCategory,
  DbProduct,
  ProductFormValues,
} from "../types/catalog";

export async function getCategories() {
  return apiRequest<DbCategory[]>("categories");
}

export async function createCategory(values: CategoryFormValues) {
  return apiRequest<DbCategory>("categories", { method: "POST", body: toCategoryPayload(values) });
}

export async function updateCategory(id: string, values: CategoryFormValues) {
  return apiRequest<DbCategory>("categories", { method: "PUT", body: { id, values: toCategoryPayload(values) } });
}

export async function deleteCategory(id: string) {
  return apiRequest<null>("categories", { method: "DELETE", body: { id } });
}

export async function getProducts() {
  return apiRequest<DbProduct[]>("products");
}

export async function createProduct(values: ProductFormValues) {
  return apiRequest<DbProduct>("products", { method: "POST", body: toProductPayload(values) });
}

export async function updateProduct(id: string, values: ProductFormValues) {
  return apiRequest<DbProduct>("products", { method: "PUT", body: { id, values: toProductPayload(values) } });
}

export async function deleteProduct(id: string) {
  return apiRequest<null>("products", { method: "DELETE", body: { id } });
}

function toCategoryPayload(values: CategoryFormValues) {
  return { name: values.name.trim(), description: values.description.trim() || null };
}

function toProductPayload(values: ProductFormValues) {
  return {
    name: values.name.trim(),
    category_id: values.category_id || null,
    description: values.description.trim() || null,
    price: values.price ? Number(values.price) : null,
    unit: values.unit.trim(),
    stock_status: values.stock_status,
    image_url: values.image_url.trim() || null,
    show_price: values.show_price,
  };
}

export function formatRupiah(price: number | null) {
  if (price === null) {
    return "Hubungi toko";
  }

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

export type CategoryResult = DbCategory[];
export type ProductResult = DbProduct[];
