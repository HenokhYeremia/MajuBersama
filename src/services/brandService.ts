import { apiRequest } from "../lib/api";
import type { BrandFormValues, DbBrand } from "../types/catalog";

export async function getBrands() {
  return apiRequest<DbBrand[]>("brands");
}

export async function createBrand(values: BrandFormValues) {
  return apiRequest<DbBrand>("brands", { method: "POST", body: toBrandPayload(values) });
}

export async function updateBrand(id: string, values: BrandFormValues) {
  return apiRequest<DbBrand>("brands", { method: "PUT", body: { id, values: toBrandPayload(values) } });
}

export async function deleteBrand(id: string) {
  return apiRequest<null>("brands", { method: "DELETE", body: { id } });
}

function toBrandPayload(values: BrandFormValues) {
  return {
    brand_name: values.brand_name.trim(),
    description: values.description.trim() || null,
    logo_url: values.logo_url.trim() || null,
    website_url: values.website_url.trim() || null,
  };
}
