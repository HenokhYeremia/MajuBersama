import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const siteUrl = (process.env.VITE_SITE_URL ?? "https://tb-maju-bersama.vercel.app").replace(
  /\/$/,
  "",
);

const routes = [
  { path: "/", priority: "1.0" },
  { path: "/gallery", priority: "0.8" },
  { path: "/brands", priority: "0.8" },
  { path: "/testimonials", priority: "0.7" },
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) => `  <url>
    <loc>${siteUrl}${route.path}</loc>
    <changefreq>weekly</changefreq>
    <priority>${route.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;

const robots = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/login

Sitemap: ${siteUrl}/sitemap.xml
`;

const distDir = resolve("dist");
await mkdir(distDir, { recursive: true });
await writeFile(resolve(distDir, "sitemap.xml"), sitemap);
await writeFile(resolve(distDir, "robots.txt"), robots);
