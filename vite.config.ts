import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: [
        "favicon.svg",
        "robots.txt",
        "icons/icon-192.png",
        "icons/icon-512.png",
        "icons/maskable-icon.png",
        "offline.html",
      ],
      workbox: {
        navigateFallback: "/offline.html",
        navigateFallbackDenylist: [/^\/admin/, /^\/admin\/login/],
        globPatterns: ["**/*.{js,css,html,svg,png,ico,txt,xml}"],
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === "image",
            handler: "CacheFirst",
            options: {
              cacheName: "tb-maju-images",
              expiration: {
                maxEntries: 80,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
          {
            urlPattern: ({ url }) => String(url).startsWith("https://fonts.googleapis.com"),
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "tb-maju-google-fonts-stylesheets",
            },
          },
          {
            urlPattern: ({ url }) => String(url).startsWith("https://fonts.gstatic.com"),
            handler: "CacheFirst",
            options: {
              cacheName: "tb-maju-google-fonts-webfonts",
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
        ],
      },
      manifest: {
        name: "TB Maju Bersama",
        short_name: "TB Maju",
        description:
          "Katalog digital TB Maju Bersama untuk bahan bangunan, hardware, cat, pipa, dan kebutuhan konstruksi.",
        theme_color: "#123d2f",
        background_color: "#f5c400",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        start_url: "/",
        lang: "id",
        categories: ["business", "shopping", "productivity"],
        icons: [
          {
            src: "/icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/icons/maskable-icon.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
    }),
  ],
});
