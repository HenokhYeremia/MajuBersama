import { createHmac, timingSafeEqual } from "node:crypto";
import { put } from "@vercel/blob";
import type { VercelRequest, VercelResponse } from "@vercel/node";

const cookieName = "tb_admin_session";
const maxBytes = 3 * 1024 * 1024;
const mimeExtensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: { message: "Metode tidak diizinkan." } });
  }
  if (!hasValidOrigin(request) || !readSession(request)) {
    return response.status(401).json({ error: { message: "Sesi admin tidak valid atau sudah berakhir." } });
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return response.status(503).json({ error: { message: "Storage gambar belum dikonfigurasi. Tambahkan BLOB_READ_WRITE_TOKEN di environment." } });
  }

  try {
    const body = request.body as { contentType?: unknown; data?: unknown; name?: unknown };
    const contentType = typeof body?.contentType === "string" ? body.contentType : "";
    const extension = mimeExtensions[contentType];
    if (!extension || typeof body.data !== "string") {
      return response.status(400).json({ error: { message: "Pilih gambar JPG, PNG, atau WebP." } });
    }
    const base64 = body.data.replace(/^data:[^;]+;base64,/, "");
    const buffer = Buffer.from(base64, "base64");
    if (buffer.byteLength === 0 || buffer.byteLength > maxBytes) {
      return response.status(400).json({ error: { message: "Ukuran gambar maksimal 3 MB." } });
    }
    if (!matchesSignature(buffer, contentType)) {
      return response.status(400).json({ error: { message: "Isi file tidak sesuai dengan format gambar." } });
    }

    const baseName = typeof body.name === "string" ? body.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-80) : "image";
    const blob = await put(`tb-maju-bersama/${Date.now()}-${baseName || "image"}.${extension}`, Uint8Array.from(buffer), {
      access: "public",
      token: process.env.BLOB_READ_WRITE_TOKEN,
      contentType,
      addRandomSuffix: true,
    });
    return response.status(201).json({ data: { url: blob.url } });
  } catch (error) {
    console.error("Image upload failed", error);
    return response.status(500).json({ error: { message: "Gagal mengunggah gambar." } });
  }
}

function matchesSignature(buffer: Buffer, mime: string) {
  if (mime === "image/jpeg") return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mime === "image/png") return buffer[0] === 137 && buffer[1] === 80 && buffer[2] === 78 && buffer[3] === 71 && buffer[4] === 13 && buffer[5] === 10 && buffer[6] === 26 && buffer[7] === 10;
  return buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP";
}

function readSession(request: VercelRequest) {
  const token = Object.fromEntries((request.headers.cookie ?? "").split(";").map((part) => part.trim().split("=")).filter(([key, value]) => key && value))[cookieName];
  const secret = process.env.SESSION_SECRET;
  if (!token || !secret) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  if (!safeEqual(signature, expected)) return false;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { email?: string; exp?: number };
    return Boolean(session.email && session.exp && session.exp > Date.now() / 1000);
  } catch { return false; }
}

function hasValidOrigin(request: VercelRequest) {
  const origin = request.headers.origin;
  const host = request.headers["x-forwarded-host"] ?? request.headers.host;
  if (!origin || !host) return process.env.NODE_ENV !== "production";
  try { return new URL(origin).host === host; } catch { return false; }
}

function safeEqual(left: string, right: string) {
  const a = Uint8Array.from(Buffer.from(left));
  const b = Uint8Array.from(Buffer.from(right));
  return a.length === b.length && timingSafeEqual(a, b);
}
