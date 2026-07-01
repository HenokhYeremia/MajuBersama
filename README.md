# TB Maju Bersama

Website profil, katalog digital, dan dashboard admin TB Maju Bersama. Data disimpan di Neon Postgres dan hanya diakses melalui Vercel Function pada `api/index.ts`.

## Fitur

- Katalog produk, kategori, galeri, testimoni, dan brand
- Pencarian dan pertanyaan multi-produk melalui WhatsApp
- Dashboard CRUD dengan autentikasi admin berbasis cookie `HttpOnly`
- SEO metadata, sitemap, PWA, offline fallback, dan SPA routing

## Menyiapkan Neon

1. Buka SQL Editor proyek Neon.
2. Jalankan `db.sql` untuk membuat tabel dan indeks.
3. Opsional: jalankan `data.sql` untuk menambahkan data awal.
4. Salin connection string Neon ke `DATABASE_URL`.

## Environment variables

Salin `.env.example` menjadi `.env` untuk pengembangan dan tambahkan nilai yang sama pada Vercel:

```text
DATABASE_URL=postgresql://user:password@host/database?sslmode=require
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=password-admin-yang-kuat
SESSION_SECRET=random-secret-minimal-32-karakter
VITE_SITE_URL=https://domain-website.example
```

`DATABASE_URL`, `ADMIN_PASSWORD`, dan `SESSION_SECRET` adalah rahasia server. Jangan memakai awalan `VITE_` untuk nilai tersebut karena variable `VITE_*` dimasukkan ke bundle browser.

## Pengembangan

```bash
npm install
npm run build
npx vercel dev
```

`npx vercel dev` diperlukan agar frontend dan endpoint `/api` berjalan bersama. `npm run dev` hanya menjalankan frontend Vite.

## Deployment Vercel

1. Hubungkan repository ke Vercel.
2. Tambahkan seluruh environment variable di atas.
3. Gunakan build command `npm run build` dan output directory `dist`.
4. Deploy, lalu uji login dan seluruh operasi CRUD.

## Keamanan

- Browser tidak pernah menerima connection string Neon.
- Operasi baca bersifat publik; operasi tulis memerlukan session admin.
- Cookie admin berlaku delapan jam, `HttpOnly`, `SameSite=Lax`, dan `Secure` pada production.
- Untuk banyak akun admin, gunakan penyedia autentikasi khusus.

Sebelum publikasi, ganti nomor WhatsApp, alamat, peta, gambar placeholder, dan metadata bisnis pada kode.
