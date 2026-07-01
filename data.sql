insert into categories (name) values
('Cat & Pelapis'),
('Pipa & Plumbing'),
('Kelistrikan'),
('Perkakas'),
('Material Bangunan')
on conflict (name) do nothing;

insert into products (name, category_id, description, price, unit, stock_status, show_price)
select 'Cat Tembok Interior 5kg', id, 'Cat tembok untuk kebutuhan rumah dan bangunan.', 85000, 'kaleng', 'available', true
from categories where name = 'Cat & Pelapis';

insert into products (name, category_id, description, price, unit, stock_status, show_price)
select 'Pipa PVC 3 Inch', id, 'Pipa PVC untuk saluran air dan instalasi bangunan.', 45000, 'batang', 'available', true
from categories where name = 'Pipa & Plumbing';

insert into products (name, category_id, description, price, unit, stock_status, show_price)
select 'Stop Kontak Broco', id, 'Stop kontak untuk kebutuhan instalasi listrik rumah.', 25000, 'pcs', 'available', true
from categories where name = 'Kelistrikan';

insert into testimonials (customer_name, role, comment, rating)
values
('Pak Budi', 'Kontraktor', 'Barang lengkap dan pelayanan cepat.', 5),
('Ibu Sari', 'Pemilik Rumah', 'Mudah tanya stok lewat WhatsApp.', 5);

insert into brands (brand_name, description)
values
('Nippon Paint', 'Produk cat dan pelapis bangunan.'),
('Broco', 'Produk kelistrikan rumah dan bangunan.'),
('Maspion', 'Perlengkapan rumah tangga dan kebutuhan teknis.');

insert into project_gallery (title, category, description)
values
('Display Produk Toko', 'Toko', 'Tampilan produk material dan perlengkapan bangunan.'),
('Rak Cat dan Perkakas', 'Produk', 'Koleksi cat, perkakas, dan kebutuhan renovasi.');
