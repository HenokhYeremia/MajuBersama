import { createHmac, timingSafeEqual } from "node:crypto";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import type { VercelRequest, VercelResponse } from "@vercel/node";

type Resource = "categories" | "products" | "gallery" | "testimonials" | "brands" | "store-profile";

const sessionCookie = "tb_admin_session";
const sessionLifetimeSeconds = 60 * 60 * 8;

export default async function handler(request: VercelRequest, response: VercelResponse) {
  try {
    if (!process.env.DATABASE_URL) {
      return fail(response, 503, "DATABASE_URL belum dikonfigurasi.");
    }

    const resource = first(request.query.resource);
    if (resource === "auth") {
      return handleAuth(request, response);
    }

    if (!isResource(resource)) {
      return fail(response, 404, "Endpoint tidak ditemukan.");
    }
    if (resource === "store-profile" && request.method !== "GET" && request.method !== "PUT") {
      response.setHeader("Allow", "GET, PUT");
      return fail(response, 405, "Metode tidak diizinkan.");
    }

    const sql = neon(process.env.DATABASE_URL);

    if (request.method === "GET") {
      const includeHidden = resource === "testimonials" && first(request.query.all) === "1";
      if (includeHidden && !readSession(request)) return fail(response, 401, "Sesi admin tidak valid atau sudah berakhir.");
      const data = await readResource(sql, resource, includeHidden);
      response.setHeader("Cache-Control", resource === "store-profile" || includeHidden ? "no-store" : "public, s-maxage=60, stale-while-revalidate=300");
      return response.status(200).json({ data });
    }

    if (!["POST", "PUT", "DELETE"].includes(request.method ?? "")) {
      response.setHeader("Allow", "GET, POST, PUT, DELETE");
      return fail(response, 405, "Metode tidak diizinkan.");
    }

    if (!readSession(request)) {
      return fail(response, 401, "Sesi admin tidak valid atau sudah berakhir.");
    }

    if (!hasValidOrigin(request)) {
      return fail(response, 403, "Origin permintaan tidak valid.");
    }

    const body = asObject(request.body);
    if (resource === "store-profile" && request.method === "PUT") {
      const values = asObject(body.values ?? body);
      const whatsapp = requiredString(values.whatsapp_number, "Nomor WhatsApp");
      if (!/^628[0-9]{7,13}$/.test(whatsapp)) throw new Error("Nomor WhatsApp harus menggunakan format 628xxxxxxxxxx.");
      const row = firstRow(await sql`update store_profile set store_name = ${requiredString(values.store_name, "Nama toko")}, tagline = ${requiredString(values.tagline, "Tagline")}, whatsapp_number = ${whatsapp}, address = ${requiredString(values.address, "Alamat")}, google_maps_url = ${requiredString(values.google_maps_url, "Link Google Maps")}, operating_hours = ${requiredString(values.operating_hours, "Jam operasional")}, updated_at = now() where id = true returning *`);
      response.setHeader("Cache-Control", "no-store");
      return response.status(200).json({ data: row });
    }
    if (request.method === "POST") {
      const data = await createResource(sql, resource, asObject(body.values ?? body));
      return response.status(201).json({ data });
    }

    const id = requiredString(body.id, "ID");
    if (request.method === "PUT") {
      if (resource === "store-profile") return fail(response, 400, "Profil toko tidak menggunakan ID.");
      const values = asObject(body.values);
      const data = resource === "testimonials" && typeof values.is_visible === "boolean" && Object.keys(values).length === 1
        ? firstRow(await sql`update testimonials set is_visible = ${values.is_visible} where id = ${id} returning *`)
        : await updateResource(sql, resource, id, values);
      return response.status(200).json({ data });
    }

    await deleteResource(sql, resource, id);
    return response.status(200).json({ data: null });
  } catch (error) {
    console.error("API error", error);
    const message = process.env.NODE_ENV === "production"
      ? "Terjadi kesalahan server."
      : error instanceof Error ? error.message : "Terjadi kesalahan server.";
    return fail(response, 500, message);
  }
}

async function handleAuth(request: VercelRequest, response: VercelResponse) {
  const action = first(request.query.action) ?? "session";

  if (request.method === "GET" && action === "session") {
    const user = readSession(request);
    return response.status(200).json({ data: { user } });
  }

  if (request.method === "POST" && action === "login") {
    if (!hasValidOrigin(request)) return fail(response, 403, "Origin permintaan tidak valid.");

    const email = requiredString(asObject(request.body).email, "Email").toLowerCase();
    const password = requiredString(asObject(request.body).password, "Password");
    const expectedEmail = process.env.ADMIN_EMAIL?.toLowerCase();
    const expectedPassword = process.env.ADMIN_PASSWORD;
    const secret = process.env.SESSION_SECRET;

    if (!expectedEmail || !expectedPassword || !secret) {
      return fail(response, 503, "Konfigurasi login admin belum lengkap.");
    }

    if (!safeEqual(email, expectedEmail) || !safeEqual(password, expectedPassword)) {
      return fail(response, 401, "Email atau password salah.");
    }

    const token = signSession({ email, exp: Math.floor(Date.now() / 1000) + sessionLifetimeSeconds });
    response.setHeader("Set-Cookie", serializeCookie(token, sessionLifetimeSeconds));
    return response.status(200).json({ data: { user: { email } } });
  }

  if (request.method === "POST" && action === "logout") {
    if (!hasValidOrigin(request)) return fail(response, 403, "Origin permintaan tidak valid.");
    response.setHeader("Set-Cookie", serializeCookie("", 0));
    return response.status(200).json({ data: null });
  }

  return fail(response, 404, "Endpoint autentikasi tidak ditemukan.");
}

type Sql = NeonQueryFunction<false, false>;

async function readResource(sql: Sql, resource: Resource, includeHidden = false) {
  switch (resource) {
    case "categories":
      return sql`select * from categories order by name asc`;
    case "products":
      return sql`select p.*, case when c.id is null then null else json_build_object('id', c.id, 'name', c.name) end as categories from products p left join categories c on c.id = p.category_id order by p.created_at desc`;
    case "gallery":
      return sql`select * from project_gallery order by created_at desc`;
    case "testimonials":
      return includeHidden
        ? sql`select * from testimonials order by created_at desc`
        : sql`select * from testimonials where is_visible = true order by created_at desc`;
    case "brands":
      return sql`select * from brands order by brand_name asc`;
    case "store-profile":
      return sql`select * from store_profile where id = true limit 1`;
  }
}

async function createResource(sql: Sql, resource: Resource, values: Record<string, unknown>) {
  switch (resource) {
    case "categories": {
      const name = requiredString(values.name, "Nama kategori");
      const description = optionalString(values.description);
      return firstRow(await sql`insert into categories (name, description) values (${name}, ${description}) returning *`);
    }
    case "products": {
      const value = productValues(values);
      return firstRow(await sql`insert into products (name, category_id, description, price, unit, stock_status, image_url, show_price) values (${value.name}, ${value.categoryId}, ${value.description}, ${value.price}, ${value.unit}, ${value.stockStatus}, ${value.imageUrl}, ${value.showPrice}) returning *`);
    }
    case "gallery": {
      const title = requiredString(values.title, "Judul");
      return firstRow(await sql`insert into project_gallery (title, category, description, image_url) values (${title}, ${optionalString(values.category)}, ${optionalString(values.description)}, ${optionalString(values.image_url)}) returning *`);
    }
    case "testimonials": {
      const customerName = requiredString(values.customer_name, "Nama pelanggan");
      const comment = requiredString(values.comment, "Komentar");
      const rating = ratingValue(values.rating);
      return firstRow(await sql`insert into testimonials (customer_name, role, comment, rating, photo_url) values (${customerName}, ${optionalString(values.role)}, ${comment}, ${rating}, ${optionalString(values.photo_url)}) returning *`);
    }
    case "store-profile": throw new Error("Profil toko hanya dapat diperbarui.");
    case "brands": {
      const brandName = requiredString(values.brand_name, "Nama brand");
      return firstRow(await sql`insert into brands (brand_name, description, logo_url, website_url) values (${brandName}, ${optionalString(values.description)}, ${optionalString(values.logo_url)}, ${optionalString(values.website_url)}) returning *`);
    }
  }
}

async function updateResource(sql: Sql, resource: Resource, id: string, values: Record<string, unknown>) {
  switch (resource) {
    case "categories": {
      const name = requiredString(values.name, "Nama kategori");
      return firstRow(await sql`update categories set name = ${name}, description = ${optionalString(values.description)} where id = ${id} returning *`);
    }
    case "products": {
      const value = productValues(values);
      return firstRow(await sql`update products set name = ${value.name}, category_id = ${value.categoryId}, description = ${value.description}, price = ${value.price}, unit = ${value.unit}, stock_status = ${value.stockStatus}, image_url = ${value.imageUrl}, show_price = ${value.showPrice} where id = ${id} returning *`);
    }
    case "gallery": {
      const title = requiredString(values.title, "Judul");
      return firstRow(await sql`update project_gallery set title = ${title}, category = ${optionalString(values.category)}, description = ${optionalString(values.description)}, image_url = ${optionalString(values.image_url)} where id = ${id} returning *`);
    }
    case "testimonials": {
      const customerName = requiredString(values.customer_name, "Nama pelanggan");
      const comment = requiredString(values.comment, "Komentar");
      const rating = ratingValue(values.rating);
      return firstRow(await sql`update testimonials set customer_name = ${customerName}, role = ${optionalString(values.role)}, comment = ${comment}, rating = ${rating}, photo_url = ${optionalString(values.photo_url)} where id = ${id} returning *`);
    }
    case "brands": {
      const brandName = requiredString(values.brand_name, "Nama brand");
      return firstRow(await sql`update brands set brand_name = ${brandName}, description = ${optionalString(values.description)}, logo_url = ${optionalString(values.logo_url)}, website_url = ${optionalString(values.website_url)} where id = ${id} returning *`);
    }
  }
}

async function deleteResource(sql: Sql, resource: Resource, id: string) {
  switch (resource) {
    case "categories": return sql`delete from categories where id = ${id}`;
    case "products": return sql`delete from products where id = ${id}`;
    case "gallery": return sql`delete from project_gallery where id = ${id}`;
    case "testimonials": return sql`delete from testimonials where id = ${id}`;
    case "brands": return sql`delete from brands where id = ${id}`;
  }
}

function productValues(values: Record<string, unknown>) {
  const stockStatus = values.stock_status === "out_of_stock" ? "out_of_stock" : "available";
  const rawPrice = values.price;
  const price = rawPrice === null || rawPrice === "" || rawPrice === undefined ? null : Number(rawPrice);
  if (price !== null && (!Number.isFinite(price) || price < 0)) throw new Error("Harga tidak valid.");

  return {
    name: requiredString(values.name, "Nama produk"),
    categoryId: optionalString(values.category_id),
    description: optionalString(values.description),
    price,
    unit: requiredString(values.unit, "Unit"),
    stockStatus,
    imageUrl: optionalString(values.image_url),
    showPrice: values.show_price !== false,
  };
}

function readSession(request: VercelRequest) {
  const token = parseCookies(request.headers.cookie ?? "")[sessionCookie];
  const secret = process.env.SESSION_SECRET;
  if (!token || !secret) return null;

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  if (!safeEqual(signature, expected)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { email?: string; exp?: number };
    if (!data.email || !data.exp || data.exp <= Date.now() / 1000) return null;
    return { email: data.email };
  } catch {
    return null;
  }
}

function signSession(data: { email: string; exp: number }) {
  const payload = Buffer.from(JSON.stringify(data)).toString("base64url");
  const signature = createHmac("sha256", process.env.SESSION_SECRET!).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function serializeCookie(value: string, maxAge: number) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${sessionCookie}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

function hasValidOrigin(request: VercelRequest) {
  const origin = request.headers.origin;
  const host = request.headers["x-forwarded-host"] ?? request.headers.host;
  if (!origin || !host) return process.env.NODE_ENV !== "production";
  try { return new URL(origin).host === host; } catch { return false; }
}

function parseCookies(header: string) {
  return Object.fromEntries(header.split(";").map((part) => part.trim().split("=")).filter(([key, value]) => key && value));
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Uint8Array.from(Buffer.from(left));
  const rightBuffer = Uint8Array.from(Buffer.from(right));
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function requiredString(value: unknown, label: string) {
  if (typeof value !== "string" || !value.trim()) throw new Error(`${label} wajib diisi.`);
  return value.trim();
}

function optionalString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function ratingValue(value: unknown) {
  return Math.min(5, Math.max(1, Number(value) || 5));
}

function asObject(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function firstRow(rows: unknown) {
  if (!Array.isArray(rows) || !rows[0]) throw new Error("Data tidak ditemukan.");
  return rows[0] as Record<string, unknown>;
}

function isResource(value: string | undefined): value is Resource {
  return ["categories", "products", "gallery", "testimonials", "brands", "store-profile"].includes(value ?? "");
}

function fail(response: VercelResponse, status: number, message: string) {
  return response.status(status).json({ error: { message } });
}
