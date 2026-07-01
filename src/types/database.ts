export type Category = {
  id: string;
  name: string;
  slug: string;
  created_at?: unknown;
};

export type Product = {
  id: string;
  category_id?: string | null;
  category_slug?: string;
  name: string;
  description?: string;
  price?: number;
  unit?: string;
  stock_status?: "available" | "empty" | "preorder";
  image_url?: string;
  show_price?: boolean;
  created_at?: unknown;
};

export type ProjectGallery = {
  id: string;
  title: string;
  category?: string;
  description?: string;
  image_url?: string;
  created_at?: unknown;
};

export type Testimonial = {
  id: string;
  customer_name: string;
  role?: string;
  comment: string;
  rating?: number;
  photo_url?: string;
  created_at?: unknown;
};

export type Brand = {
  id: string;
  brand_name: string;
  description?: string;
  logo_url?: string;
  website_url?: string;
  created_at?: unknown;
};
