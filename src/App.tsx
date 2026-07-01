import { useEffect, useState } from "react";
import { Seo } from "./components/Seo";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { AdminLoginPage } from "./pages/AdminLoginPage";
import { BrandsPage } from "./pages/BrandsPage";
import { GalleryPage } from "./pages/GalleryPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PublicWebsite } from "./pages/PublicWebsite";
import { TestimonialsPage } from "./pages/TestimonialsPage";

function App() {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleNavigation = () => setPath(window.location.pathname);
    window.addEventListener("popstate", handleNavigation);

    return () => window.removeEventListener("popstate", handleNavigation);
  }, []);

  if (path === "/admin/login") {
    return (
      <>
        <Seo
          title="Login Admin | TB Maju Bersama"
          description="Halaman login admin katalog TB Maju Bersama."
          path="/admin/login"
          noIndex
        />
        <AdminLoginPage />
      </>
    );
  }

  if (path === "/admin") {
    return (
      <>
        <Seo
          title="Admin Dashboard | TB Maju Bersama"
          description="Dashboard admin untuk mengelola katalog dan galeri TB Maju Bersama."
          path="/admin"
          noIndex
        />
        <AdminDashboardPage />
      </>
    );
  }

  if (path === "/gallery") {
    return (
      <>
        <Seo
          title="Galeri Toko dan Proyek | TB Maju Bersama"
          description="Lihat galeri toko, display produk, proyek pelanggan, dan dokumentasi renovasi dari TB Maju Bersama."
          path="/gallery"
        />
        <GalleryPage />
      </>
    );
  }

  if (path === "/testimonials") {
    return (
      <>
        <Seo
          title="Testimoni Pelanggan | TB Maju Bersama"
          description="Baca ulasan pelanggan, tukang, pemilik rumah, dan proyek lokal tentang TB Maju Bersama."
          path="/testimonials"
        />
        <TestimonialsPage />
      </>
    );
  }

  if (path === "/brands") {
    return (
      <>
        <Seo
          title="Brand dan Supplier | TB Maju Bersama"
          description="Lihat brand produk dan supplier partner yang tersedia di TB Maju Bersama."
          path="/brands"
        />
        <BrandsPage />
      </>
    );
  }

  if (path === "/") {
    return (
      <>
        <Seo
          title="TB Maju Bersama | Toko Bahan Bangunan"
          description="TB Maju Bersama adalah toko bahan bangunan dan perlengkapan rumah untuk cat, pipa, alat listrik, hardware, produk proyek, dan kebutuhan konstruksi."
          path="/"
        />
        <PublicWebsite />
      </>
    );
  }

  return (
    <>
      <Seo
        title="404 | TB Maju Bersama"
        description="Halaman TB Maju Bersama tidak ditemukan."
        path={path}
        noIndex
      />
      <NotFoundPage />
    </>
  );
}

export default App;
