import { apiRequest } from "../lib/api";

export type StoreProfile = {
  id?: boolean;
  store_name: string;
  tagline: string;
  whatsapp_number: string;
  address: string;
  google_maps_url: string;
  operating_hours: string;
  updated_at?: string;
};

export const defaultStoreProfile: StoreProfile = {
  store_name: "TB Maju Bersama",
  tagline: "Toko Bahan Bangunan Lokal",
  whatsapp_number: "6281364799131",
  address: "Jl. Sultan Ageng Tirtayasa, Kecomberan, Kec. Talun, Kabupaten Cirebon, Jawa Barat 45171",
  google_maps_url: "https://maps.app.goo.gl/HeJ6gnPbFX4jAovn9",
  operating_hours: "Senin-Sabtu, 08.00-17.00 WIB",
};

export async function getStoreProfile() {
  return apiRequest<StoreProfile[]>("store-profile");
}

export async function updateStoreProfile(values: StoreProfile) {
  return apiRequest<StoreProfile>("store-profile", { method: "PUT", body: { values } });
}
