export type StockStatus = "available" | "out_of_stock";

export type DbCategory = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type DbProduct = {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number | null;
  unit: string;
  stock_status: StockStatus;
  image_url: string | null;
  show_price: boolean;
  created_at: string;
  categories?: Pick<DbCategory, "id" | "name"> | null;
};

export type CategoryFormValues = {
  name: string;
  description: string;
};

export type ProductFormValues = {
  name: string;
  category_id: string;
  description: string;
  price: string;
  unit: string;
  stock_status: StockStatus;
  image_url: string;
  show_price: boolean;
};

export type GalleryCategory = "Toko" | "Produk" | "Proyek" | "Renovasi" | "Lainnya";

export type DbGalleryItem = {
  id: string;
  title: string;
  category: GalleryCategory | null;
  description: string | null;
  image_url: string | null;
  created_at: string;
};

export type GalleryFormValues = {
  title: string;
  category: GalleryCategory;
  description: string;
  image_url: string;
};

export type DbTestimonial = {
  id: string;
  customer_name: string;
  role: string | null;
  comment: string;
  rating: number;
  photo_url: string | null;
  is_visible: boolean;
  created_at: string;
};

export type TestimonialFormValues = {
  customer_name: string;
  role: string;
  comment: string;
  rating: string;
  photo_url: string;
};

export type DbBrand = {
  id: string;
  brand_name: string;
  description: string | null;
  logo_url: string | null;
  website_url: string | null;
  created_at: string;
};

export type BrandFormValues = {
  brand_name: string;
  description: string;
  logo_url: string;
  website_url: string;
};
