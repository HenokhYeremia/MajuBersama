create extension if not exists pgcrypto;

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references categories(id) on delete set null,
  name text not null,
  description text,
  price numeric check (price is null or price >= 0),
  unit text not null default 'pcs',
  stock_status text not null default 'available' check (stock_status in ('available', 'out_of_stock')),
  image_url text,
  show_price boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists project_gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text,
  description text,
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  role text,
  comment text not null,
  rating int not null default 5 check (rating between 1 and 5),
  photo_url text,
  created_at timestamptz not null default now()
);

create table if not exists brands (
  id uuid primary key default gen_random_uuid(),
  brand_name text not null unique,
  description text,
  logo_url text,
  website_url text,
  created_at timestamptz not null default now()
);

create index if not exists products_category_id_idx on products(category_id);
create index if not exists products_created_at_idx on products(created_at desc);
create index if not exists gallery_created_at_idx on project_gallery(created_at desc);
create index if not exists testimonials_created_at_idx on testimonials(created_at desc);

create table if not exists store_profile (
  id boolean primary key default true check (id),
  store_name text not null default 'TB Maju Bersama',
  tagline text not null default 'Toko Bahan Bangunan Lokal',
  whatsapp_number text not null default '6281364799131',
  address text not null default 'Jl. Sultan Ageng Tirtayasa, Kecomberan, Kec. Talun, Kabupaten Cirebon, Jawa Barat 45171',
  google_maps_url text not null default 'https://maps.app.goo.gl/HeJ6gnPbFX4jAovn9',
  operating_hours text not null default 'Senin-Sabtu, 08.00-17.00 WIB',
  updated_at timestamptz not null default now()
);

insert into store_profile (id) values (true) on conflict (id) do nothing;
alter table testimonials add column if not exists is_visible boolean not null default true;
