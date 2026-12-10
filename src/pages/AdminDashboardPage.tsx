import {
  Boxes, Check, ImagePlus, LayoutDashboard, LogOut, Menu,
  MessageSquareQuote, Package, Plus, Search, ShieldCheck, Store, Tags, X,
  ExternalLink, Pencil, Trash2, TrendingUp, AlertTriangle, PackageCheck,
} from "lucide-react";
import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import { AdminBrandsSection } from "../components/AdminBrandsSection";
import { AdminGallerySection } from "../components/AdminGallerySection";
import { AdminTestimonialsSection } from "../components/AdminTestimonialsSection";
import { ImageUploader } from "../components/ImageUploader";
import { logoutAdmin, useAuth } from "../hooks/useAuth";
import { useCatalog } from "../hooks/useCatalog";
import { createCategory, createProduct, deleteCategory, deleteProduct, formatRupiah, updateCategory, updateProduct } from "../services/catalogService";
import { buildDashboardStats } from "../services/dashboardStats";
import { defaultStoreProfile, getStoreProfile, updateStoreProfile, type StoreProfile } from "../services/storeProfileService";
import type { CategoryFormValues, DbCategory, DbProduct, ProductFormValues } from "../types/catalog";

type Tab = "overview" | "products" | "categories" | "gallery" | "testimonials" | "profile";
const nav: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Ringkasan", icon: LayoutDashboard },
  { id: "products", label: "Produk", icon: Boxes },
  { id: "categories", label: "Kategori", icon: Tags },
  { id: "gallery", label: "Galeri", icon: ImagePlus },
  { id: "testimonials", label: "Testimoni", icon: MessageSquareQuote },
  { id: "profile", label: "Profil & Brand", icon: ShieldCheck },
];
const blankProduct: ProductFormValues = { name: "", category_id: "", description: "", price: "", unit: "pcs", stock_status: "available", image_url: "", show_price: true };
const blankCategory: CategoryFormValues = { name: "", description: "" };
const units = ["pcs", "sak", "dus", "roll", "batang", "lonjor", "meter", "kaleng", "pail", "kg", "m³"];
const inputClass = "mt-1.5 h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm font-semibold text-brand-ink outline-none transition focus:border-brand-green focus:ring-2 focus:ring-brand-green/10";

export function AdminDashboardPage() {
  const { loading: authLoading, session, user } = useAuth();
  const { categories, products, loading, error, refresh } = useCatalog();
  const [tab, setTab] = useState<Tab>("overview");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [galleryCreateRequested, setGalleryCreateRequested] = useState(false);
  const [productForm, setProductForm] = useState(blankProduct);
  const [categoryForm, setCategoryForm] = useState(blankCategory);
  const [editingProduct, setEditingProduct] = useState<DbProduct | null>(null);
  const [editingCategory, setEditingCategory] = useState<DbCategory | null>(null);
  const [productModal, setProductModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [profile, setProfile] = useState<StoreProfile>(defaultStoreProfile);

  useEffect(() => {
    if (!authLoading && !session) window.location.assign("/admin/login");
  }, [authLoading, session]);
  useEffect(() => {
    void getStoreProfile().then((result) => { if (result.data?.[0]) setProfile(result.data[0]); });
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 4500);
    return () => window.clearTimeout(timeout);
  }, [notice]);
  useEffect(() => {
    if (!drawerOpen) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setDrawerOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = overflow; window.removeEventListener("keydown", onKey); };
  }, [drawerOpen]);

  const stats = useMemo(() => buildDashboardStats(categories, products), [categories, products]);
  const filteredProducts = useMemo(() => products.filter((item) =>
    item.name.toLocaleLowerCase("id").includes(query.toLocaleLowerCase("id")) &&
    (categoryFilter === "all" || item.category_id === categoryFilter) &&
    (stockFilter === "all" || item.stock_status === stockFilter)), [products, query, categoryFilter, stockFilter]);
  const current = nav.find((item) => item.id === tab)!;
  const descriptions: Record<Tab, string> = {
    overview: "Pantau katalog dan aktivitas toko dalam satu tampilan.",
    products: "Kelola harga, kategori, ketersediaan, dan informasi produk.",
    categories: "Atur pengelompokan katalog bahan bangunan.",
    gallery: "Kelola foto toko, armada, produk, dan proyek.",
    testimonials: "Kelola ulasan yang ditampilkan kepada pelanggan.",
    profile: "Kelola brand supplier dan informasi toko.",
  };

  function go(next: Tab) { setTab(next); setDrawerOpen(false); setNotice(null); }
  function newProduct() { setEditingProduct(null); setProductForm(blankProduct); setProductModal(true); }
  function editProduct(item: DbProduct) {
    setEditingProduct(item);
    setProductForm({ name: item.name, category_id: item.category_id ?? "", description: item.description ?? "", price: item.price == null ? "" : String(item.price), unit: item.unit, stock_status: item.stock_status, image_url: item.image_url ?? "", show_price: item.show_price });
    setProductModal(true);
  }
  async function submitProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setNotice(null);
    const result = editingProduct ? await updateProduct(editingProduct.id, productForm) : await createProduct(productForm);
    setSaving(false);
    if (result.error) { setNotice({ text: result.error.message, error: true }); return; }
    setProductModal(false); setNotice({ text: editingProduct ? "Produk diperbarui." : "Produk ditambahkan." }); await refresh();
  }
  async function submitCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setNotice(null);
    const result = editingCategory ? await updateCategory(editingCategory.id, categoryForm) : await createCategory(categoryForm);
    setSaving(false);
    if (result.error) { setNotice({ text: result.error.message, error: true }); return; }
    setCategoryForm(blankCategory); setEditingCategory(null); setNotice({ text: "Kategori berhasil disimpan." }); await refresh();
  }
  async function toggleProduct(item: DbProduct, field: "stock_status" | "show_price") {
    const values: ProductFormValues = { name: item.name, category_id: item.category_id ?? "", description: item.description ?? "", price: item.price == null ? "" : String(item.price), unit: item.unit, stock_status: field === "stock_status" ? (item.stock_status === "available" ? "out_of_stock" : "available") : item.stock_status, image_url: item.image_url ?? "", show_price: field === "show_price" ? !item.show_price : item.show_price };
    const result = await updateProduct(item.id, values);
    setNotice(result.error ? { text: result.error.message, error: true } : { text: "Pengaturan produk diperbarui." });
    if (!result.error) await refresh();
  }
  async function removeProduct(item: DbProduct) {
    if (!window.confirm(`Hapus produk “${item.name}”?`)) return;
    const result = await deleteProduct(item.id); setNotice(result.error ? { text: result.error.message, error: true } : { text: "Produk dihapus." }); if (!result.error) await refresh();
  }
  async function removeCategory(item: DbCategory) {
    if (!window.confirm(`Hapus kategori “${item.name}”?`)) return;
    const result = await deleteCategory(item.id); setNotice(result.error ? { text: result.error.message, error: true } : { text: "Kategori dihapus." }); if (!result.error) await refresh();
  }
  async function saveProfile() { setSaving(true); const result = await updateStoreProfile(profile); setSaving(false); setNotice(result.error ? { text: result.error.message, error: true } : { text: "Profil toko berhasil disimpan." }); if (result.data) setProfile(result.data); }
  async function signOut() { await logoutAdmin(); window.location.assign("/admin/login"); }

  if (authLoading || !session) return <main className="grid min-h-screen place-items-center bg-brand-mist font-bold text-brand-ink">Memeriksa akses admin...</main>;

  return <main className="min-h-screen bg-[#F6F7F2] text-brand-ink lg:pl-[17rem]">
    <Sidebar userEmail={user?.email ?? "Admin"} active={tab} onNavigate={go} onLogout={() => void signOut()} mobileOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
    <div className="min-h-screen min-w-0">
      <header className="sticky top-0 z-20 border-b border-neutral-200/80 bg-[#F6F7F2]/95 px-4 py-4 backdrop-blur sm:px-7 lg:px-10">
        <div className="mx-auto flex max-w-[1440px] items-center gap-3">
          <button onClick={() => setDrawerOpen(true)} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-neutral-200 bg-white lg:hidden" aria-label="Buka navigasi"><Menu size={19}/></button>
          <div className="min-w-0 flex-1"><h1 className="truncate text-xl font-black sm:text-2xl">{current.label}</h1><p className="mt-0.5 hidden text-sm text-neutral-500 sm:block">{descriptions[tab]}</p></div>
          {tab === "products" && <button onClick={newProduct} className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#0E3224] px-4 text-sm font-extrabold text-white shadow-sm hover:bg-brand-green"><Plus size={17}/> <span className="hidden sm:inline">Tambah Produk</span><span className="sm:hidden">Tambah</span></button>}
        </div>
      </header>
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
        {notice && <div role={notice.error ? "alert" : "status"} className={`mb-5 flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-bold ${notice.error ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-900"}`}><span>{notice.text}</span><button onClick={() => setNotice(null)} aria-label="Tutup notifikasi"><X size={16}/></button></div>}
        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-800">{error}</div>}
        {tab === "overview" && <Overview stats={stats} loading={loading} products={products} onAddProduct={() => { go("products"); newProduct(); }} onAddCategory={() => { go("categories"); setEditingCategory(null); setCategoryForm(blankCategory); }} onGallery={() => { setGalleryCreateRequested(true); go("gallery"); }} />}
        {tab === "products" && <ProductsPanel products={filteredProducts} categories={categories} loading={loading} search={query} setSearch={setQuery} categoryFilter={categoryFilter} setCategoryFilter={setCategoryFilter} stockFilter={stockFilter} setStockFilter={setStockFilter} onEdit={editProduct} onDelete={(item) => void removeProduct(item)} onToggle={(item, field) => void toggleProduct(item, field)} />}
        {tab === "categories" && <CategoriesPanel categories={categories} products={products} loading={loading} form={categoryForm} setForm={setCategoryForm} editing={editingCategory} setEditing={setEditingCategory} onSubmit={submitCategory} onDelete={(item) => void removeCategory(item)} saving={saving} />}
        {tab === "gallery" && <AdminGallerySection openCreate={galleryCreateRequested} onCreateOpened={() => setGalleryCreateRequested(false)} />}
        {tab === "testimonials" && <AdminTestimonialsSection />}
        {tab === "profile" && <><ProfilePanel profile={profile} setProfile={setProfile} saving={saving} onSave={() => void saveProfile()} /><AdminBrandsSection /></>}
      </div>
    </div>
    {productModal && <ProductModal form={productForm} setForm={setProductForm} categories={categories} saving={saving} editing={Boolean(editingProduct)} onClose={() => setProductModal(false)} onSubmit={submitProduct} />}
  </main>;
}

function Sidebar({ userEmail, active, onNavigate, onLogout, mobileOpen, onClose }: { userEmail: string; active: Tab; onNavigate: (tab: Tab) => void; onLogout: () => void; mobileOpen: boolean; onClose: () => void }) {
  return <>
    {mobileOpen && <button onClick={onClose} aria-label="Tutup menu" className="fixed inset-0 z-40 bg-[#0E3224]/50 backdrop-blur-sm lg:hidden"/>}
    <aside className={`fixed inset-y-0 left-0 z-50 flex w-[17rem] flex-col bg-[#0E3224] px-4 py-5 text-white shadow-xl transition-transform duration-200 lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="flex items-center gap-3 px-2 pb-7"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#F5C400] text-[#0E3224]"><Store size={23}/></span><div className="min-w-0 flex-1"><p className="text-[10px] font-black uppercase tracking-[.16em] text-[#F5C400]">TB Maju Bersama</p><p className="mt-1 truncate text-xs text-white/65">{userEmail}</p></div><button onClick={onClose} className="lg:hidden" aria-label="Tutup menu"><X size={19}/></button></div>
      <p className="px-3 pb-2 text-[10px] font-black uppercase tracking-[.15em] text-white/40">Menu utama</p>
      <nav className="space-y-1">{nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => onNavigate(id)} className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-bold transition ${active === id ? "bg-[#F5C400] text-[#0E3224] shadow-sm" : "text-white/75 hover:bg-white/10 hover:text-white"}`}><Icon size={18}/>{label}</button>)}</nav>
      <div className="mt-auto space-y-2 border-t border-white/10 pt-4"><a href="/" target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold text-white/80 hover:bg-white/10 hover:text-white"><ExternalLink size={17}/>Lihat Website</a><button onClick={onLogout} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-bold text-white/80 hover:bg-white/10 hover:text-white"><LogOut size={17}/>Keluar</button></div>
    </aside>
  </>;
}

function Overview({ stats, loading, products, onAddProduct, onAddCategory, onGallery }: { stats: ReturnType<typeof buildDashboardStats>; loading: boolean; products: DbProduct[]; onAddProduct: () => void; onAddCategory: () => void; onGallery: () => void }) {
  const kpis = [{ label: "Total Produk", value: stats.totalProducts, icon: Boxes, tone: "green" }, { label: "Total Kategori", value: stats.totalCategories, icon: Tags, tone: "sage" }, { label: "Produk Tersedia", value: stats.availableProducts, icon: PackageCheck, tone: "green" }, { label: "Stok Habis / Restock", value: stats.outOfStockProducts, icon: AlertTriangle, tone: stats.outOfStockProducts ? "yellow" : "sage" }];
  return <div className="space-y-6">
    <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">{kpis.map(({ label, value, icon: Icon, tone }) => <section key={label} className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><span className="text-sm font-bold text-neutral-500">{label}</span><span className={`grid h-10 w-10 place-items-center rounded-xl ${tone === "yellow" ? "bg-[#F5C400]/20 text-[#725B00]" : tone === "green" ? "bg-[#0E3224]/10 text-[#0E3224]" : "bg-[#F6F7F2] text-brand-green"}`}><Icon size={19}/></span></div><p className={`mt-4 text-3xl font-black ${tone === "yellow" && value > 0 ? "text-amber-700" : "text-[#0E3224]"}`}>{loading ? "—" : value}</p></section>)}</div>
    <section className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-sm"><div className="mb-4"><h2 className="font-black">Aksi cepat</h2><p className="mt-1 text-sm text-neutral-500">Pintasan ke pengelolaan toko.</p></div><div className="flex flex-wrap gap-3"><button onClick={onAddProduct} className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#0E3224] px-4 text-sm font-extrabold text-white hover:bg-brand-green"><Plus size={17}/>Tambah Produk Baru</button><button onClick={onAddCategory} className="inline-flex h-11 items-center gap-2 rounded-xl border border-neutral-200 px-4 text-sm font-extrabold hover:bg-[#F6F7F2]"><Plus size={17}/>Tambah Kategori</button><button onClick={onGallery} className="inline-flex h-11 items-center gap-2 rounded-xl border border-neutral-200 px-4 text-sm font-extrabold hover:bg-[#F6F7F2]"><ImagePlus size={17}/>Upload Foto Galeri</button></div></section>
    <div className="grid gap-5 xl:grid-cols-2"><section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4"><div><h2 className="font-black">Produk terbaru</h2><p className="mt-1 text-xs text-neutral-500">5 produk terakhir ditambahkan</p></div><TrendingUp size={19} className="text-brand-green"/></div><div className="overflow-x-auto"><table className="w-full min-w-[500px] text-left text-sm"><thead className="bg-[#F6F7F2] text-xs uppercase text-neutral-500"><tr><th className="px-5 py-3">Produk</th><th className="px-4 py-3">Harga</th><th className="px-4 py-3">Stok</th></tr></thead><tbody>{loading ? <tr><td colSpan={3} className="px-5 py-8 text-neutral-500">Memuat data…</td></tr> : stats.latestProducts.map((item) => <tr key={item.id} className="border-t border-neutral-100"><td className="px-5 py-3"><p className="font-bold">{item.name}</p><p className="mt-0.5 text-xs text-neutral-500">{item.categories?.name ?? "Tanpa kategori"}</p></td><td className="px-4 py-3 font-semibold">{item.show_price ? formatRupiah(item.price) : "Disembunyikan"}<span className="text-xs text-neutral-500"> / {item.unit}</span></td><td className="px-4 py-3"><StockBadge status={item.stock_status}/></td></tr>)}</tbody></table>{!loading && products.length === 0 && <p className="px-5 py-8 text-sm text-neutral-500">Belum ada produk di katalog.</p>}</div></section>
      <section className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-sm"><div className="mb-5"><h2 className="font-black">Produk per kategori</h2><p className="mt-1 text-xs text-neutral-500">Distribusi item dalam katalog</p></div><div className="space-y-4">{stats.productsPerCategory.length === 0 ? <p className="py-8 text-sm text-neutral-500">Belum ada kategori untuk ditampilkan.</p> : stats.productsPerCategory.map((item) => { const percent = stats.totalProducts ? Math.round(item.total / stats.totalProducts * 100) : 0; return <div key={item.category}><div className="mb-1.5 flex justify-between gap-3 text-sm"><span className="truncate font-bold">{item.category}</span><span className="shrink-0 text-neutral-500">{item.total} produk</span></div><div className="h-2.5 overflow-hidden rounded-full bg-[#F6F7F2]"><div className="h-full rounded-full bg-[#0E3224] transition-all" style={{ width: `${percent}%` }}/></div></div>; })}</div></section></div>
  </div>;
}

function ProductsPanel({ products, categories, loading, search, setSearch, categoryFilter, setCategoryFilter, stockFilter, setStockFilter, onEdit, onDelete, onToggle }: { products: DbProduct[]; categories: DbCategory[]; loading: boolean; search: string; setSearch: (value: string) => void; categoryFilter: string; setCategoryFilter: (value: string) => void; stockFilter: string; setStockFilter: (value: string) => void; onEdit: (item: DbProduct) => void; onDelete: (item: DbProduct) => void; onToggle: (item: DbProduct, field: "stock_status" | "show_price") => void }) {
  return <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm"><div className="grid gap-3 border-b border-neutral-100 p-4 sm:grid-cols-2 xl:grid-cols-[minmax(240px,1fr)_220px_180px]"><label className="relative"><Search size={17} className="absolute left-3 top-3.5 text-neutral-400"/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama produk…" className={`${inputClass} mt-0 pl-9`}/></label><select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className={`${inputClass} mt-0`}><option value="all">Semua Kategori</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)} className={`${inputClass} mt-0`}><option value="all">Semua Status</option><option value="available">Tersedia</option><option value="out_of_stock">Habis</option></select></div><div className="overflow-x-auto"><table className="w-full min-w-[1050px] text-left text-sm"><thead className="bg-[#F6F7F2] text-[11px] uppercase tracking-wide text-neutral-500"><tr>{["Produk", "Kategori", "Harga & Unit", "Stok", "Tampilkan Harga", "Aksi"].map((label) => <th key={label} className="px-4 py-3 font-extrabold">{label}</th>)}</tr></thead><tbody>{loading ? <tr><td colSpan={6} className="px-4 py-10 text-center text-neutral-500">Memuat produk…</td></tr> : products.length === 0 ? <tr><td colSpan={6} className="px-4 py-10 text-center text-neutral-500">Produk tidak ditemukan.</td></tr> : products.map((item) => <tr key={item.id} className="border-t border-neutral-100"><td className="px-4 py-3"><div className="flex items-center gap-3"><div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#F6F7F2]">{item.image_url ? <img src={item.image_url} alt="" className="h-full w-full object-cover"/> : <Package size={19} className="text-neutral-400"/>}</div><div><p className="font-extrabold">{item.name}</p><p className="mt-0.5 max-w-52 truncate text-xs text-neutral-500">{item.description ?? "Tanpa deskripsi"}</p></div></div></td><td className="px-4 py-3 text-neutral-600">{item.categories?.name ?? "Tanpa kategori"}</td><td className="px-4 py-3 font-bold">{item.price == null ? "Hubungi toko" : formatRupiah(item.price)}<span className="font-medium text-neutral-500"> / {item.unit}</span></td><td className="px-4 py-3"><Toggle checked={item.stock_status === "available"} label={item.stock_status === "available" ? "Tersedia" : "Habis"} onClick={() => onToggle(item, "stock_status")}/></td><td className="px-4 py-3"><Toggle checked={item.show_price} label={item.show_price ? "Ya" : "Tidak"} onClick={() => onToggle(item, "show_price")}/></td><td className="px-4 py-3"><div className="flex gap-2"><button onClick={() => onEdit(item)} className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-200 text-brand-green hover:bg-[#F6F7F2]" aria-label="Edit produk"><Pencil size={15}/></button><button onClick={() => onDelete(item)} className="grid h-9 w-9 place-items-center rounded-lg border border-red-200 text-red-700 hover:bg-red-50" aria-label="Hapus produk"><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div><p className="border-t border-neutral-100 px-4 py-3 text-xs text-neutral-500">Menampilkan {products.length} produk</p></section>;
}

function CategoriesPanel({ categories, products, loading, form, setForm, editing, setEditing, onSubmit, onDelete, saving }: { categories: DbCategory[]; products: DbProduct[]; loading: boolean; form: CategoryFormValues; setForm: (value: CategoryFormValues) => void; editing: DbCategory | null; setEditing: (value: DbCategory | null) => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void; onDelete: (item: DbCategory) => void; saving: boolean }) {
  return <div className="grid gap-5 xl:grid-cols-[.7fr_1.3fr]"><section className="h-fit rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-sm"><h2 className="text-lg font-black">{editing ? "Edit Kategori" : "Tambah Kategori"}</h2><p className="mt-1 text-sm text-neutral-500">Buat grup agar katalog lebih mudah dijelajahi.</p><form onSubmit={onSubmit} className="mt-5 space-y-4"><label className="block text-sm font-bold">Nama kategori<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass}/></label><label className="block text-sm font-bold">Deskripsi<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} className="mt-1.5 w-full rounded-xl border border-neutral-200 p-3 text-sm outline-none focus:border-brand-green"/></label><div className="flex gap-2"><button disabled={saving} className="h-11 rounded-xl bg-[#0E3224] px-4 text-sm font-bold text-white disabled:opacity-50">{saving ? "Menyimpan…" : editing ? "Simpan Perubahan" : "Tambah Kategori"}</button>{editing && <button type="button" onClick={() => { setEditing(null); setForm(blankCategory); }} className="h-11 rounded-xl border px-4 text-sm font-bold">Batal</button>}</div></form></section><section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm"><div className="border-b border-neutral-100 p-5"><h2 className="font-black">Daftar Kategori</h2><p className="mt-1 text-sm text-neutral-500">Kategori dan jumlah produk di dalamnya.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[580px] text-left text-sm"><thead className="bg-[#F6F7F2] text-xs uppercase text-neutral-500"><tr><th className="px-5 py-3">Nama</th><th className="px-4 py-3">Deskripsi</th><th className="px-4 py-3">Produk</th><th className="px-4 py-3">Aksi</th></tr></thead><tbody>{loading ? <tr><td colSpan={4} className="p-8 text-neutral-500">Memuat kategori…</td></tr> : categories.map((item) => <tr key={item.id} className="border-t border-neutral-100"><td className="px-5 py-4 font-bold">{item.name}</td><td className="max-w-60 truncate px-4 py-4 text-neutral-500">{item.description || "—"}</td><td className="px-4 py-4">{products.filter((product) => product.category_id === item.id).length}</td><td className="px-4 py-4"><div className="flex gap-2"><button onClick={() => { setEditing(item); setForm({ name: item.name, description: item.description ?? "" }); }} className="grid h-9 w-9 place-items-center rounded-lg border text-brand-green" aria-label="Edit kategori"><Pencil size={15}/></button><button onClick={() => onDelete(item)} className="grid h-9 w-9 place-items-center rounded-lg border border-red-200 text-red-700" aria-label="Hapus kategori"><Trash2 size={15}/></button></div></td></tr>)}</tbody></table>{!loading && categories.length === 0 && <p className="p-8 text-sm text-neutral-500">Belum ada kategori.</p>}</div></section></div>;
}

function ProductModal({ form, setForm, categories, saving, editing, onClose, onSubmit }: { form: ProductFormValues; setForm: (value: ProductFormValues) => void; categories: DbCategory[]; saving: boolean; editing: boolean; onClose: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  useEffect(() => { const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [onClose]);
  return <div className="fixed inset-0 z-[60] flex justify-end bg-[#0E3224]/45 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><section role="dialog" aria-modal="true" aria-labelledby="product-modal-title" className="flex h-full w-full max-w-2xl flex-col bg-[#F6F7F2] shadow-2xl"><header className="flex items-center justify-between border-b border-neutral-200 bg-white px-5 py-4 sm:px-7"><div><h2 id="product-modal-title" className="text-xl font-black">{editing ? "Edit Produk" : "Tambah Produk"}</h2><p className="mt-1 text-sm text-neutral-500">Lengkapi detail barang untuk katalog.</p></div><button onClick={onClose} aria-label="Tutup" className="grid h-10 w-10 place-items-center rounded-xl border"><X size={18}/></button></header><form id="product-form" onSubmit={onSubmit} className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-7"><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-bold sm:col-span-2">Nama Produk<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass}/></label><label className="text-sm font-bold">Kategori<select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className={inputClass}><option value="">Tanpa kategori</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label className="text-sm font-bold">Harga<input type="number" min="0" step="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={inputClass} placeholder="Contoh: 65000"/></label><label className="text-sm font-bold">Satuan<input list="material-units" required value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className={inputClass}/><datalist id="material-units">{units.map((unit) => <option key={unit} value={unit}/>)}</datalist></label><label className="text-sm font-bold">Status stok<select value={form.stock_status} onChange={(e) => setForm({ ...form, stock_status: e.target.value as ProductFormValues["stock_status"] })} className={inputClass}><option value="available">Tersedia</option><option value="out_of_stock">Habis</option></select></label><div className="sm:col-span-2"><ImageUploader label="Gambar Produk" value={form.image_url} onChange={(image_url) => setForm({ ...form, image_url })}/></div><label className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-3 text-sm font-bold sm:col-span-2"><input type="checkbox" checked={form.show_price} onChange={(e) => setForm({ ...form, show_price: e.target.checked })} className="h-4 w-4 accent-[#0E3224]"/>Tampilkan harga pada website</label><label className="text-sm font-bold sm:col-span-2">Deskripsi<textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1.5 w-full rounded-xl border border-neutral-200 p-3 text-sm outline-none focus:border-brand-green"/></label></div></form><footer className="flex justify-end gap-3 border-t border-neutral-200 bg-white p-4 sm:px-7"><button type="button" onClick={onClose} className="h-11 rounded-xl border px-4 text-sm font-bold">Batal</button><button form="product-form" disabled={saving} className="h-11 rounded-xl bg-[#0E3224] px-5 text-sm font-extrabold text-white disabled:opacity-50">{saving ? "Menyimpan…" : editing ? "Simpan Perubahan" : "Simpan Produk"}</button></footer></section></div>;
}

function ProfilePanel({ profile, setProfile, saving, onSave }: { profile: StoreProfile; setProfile: (value: StoreProfile) => void; saving: boolean; onSave: () => void }) {
  type ProfileKey = "store_name" | "tagline" | "whatsapp_number" | "address" | "google_maps_url" | "operating_hours";
  const fields: { key: ProfileKey; label: string; multiline?: boolean; type?: string }[] = [
    { key: "store_name", label: "Nama Toko" }, { key: "tagline", label: "Tagline" }, { key: "whatsapp_number", label: "WhatsApp Admin" }, { key: "address", label: "Alamat Lengkap", multiline: true }, { key: "google_maps_url", label: "Link Google Maps", type: "url" }, { key: "operating_hours", label: "Jam Operasional", multiline: true },
  ];
  return <section className="mb-6 rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-sm sm:p-7"><div className="mb-5"><h2 className="text-lg font-black">Profil toko</h2><p className="mt-1 text-sm text-neutral-500">Perubahan di sini akan tampil di website publik.</p></div><form onSubmit={(event) => { event.preventDefault(); onSave(); }} className="grid gap-4 sm:grid-cols-2">{fields.map(({ key, label, multiline, type }) => <label key={key} className="text-sm font-bold">{label}{multiline ? <textarea required rows={key === "address" ? 3 : 2} value={profile[key] ?? ""} onChange={(event) => setProfile({ ...profile, [key]: event.target.value })} className="mt-1.5 w-full rounded-xl border border-neutral-200 p-3 text-sm outline-none focus:border-brand-green"/> : <input required type={type ?? "text"} pattern={key === "whatsapp_number" ? "628[0-9]{7,13}" : undefined} title={key === "whatsapp_number" ? "Gunakan format internasional tanpa +, misalnya 6281234567890" : undefined} value={profile[key] ?? ""} onChange={(event) => setProfile({ ...profile, [key]: event.target.value })} className={inputClass}/>}</label>)}<div className="sm:col-span-2"><button disabled={saving} className="h-11 rounded-xl bg-[#0E3224] px-5 text-sm font-extrabold text-white disabled:opacity-60">{saving ? "Menyimpan…" : "Simpan Profil"}</button></div></form></section>;
}
function StockBadge({ status }: { status: DbProduct["stock_status"] }) { return <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${status === "available" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>{status === "available" ? "Tersedia" : "Habis"}</span>; }
function Toggle({ checked, label, onClick }: { checked: boolean; label: string; onClick: () => void }) { return <button type="button" role="switch" aria-checked={checked} onClick={onClick} className="inline-flex items-center gap-2"><span className={`relative h-6 w-10 rounded-full transition ${checked ? "bg-[#0E3224]" : "bg-neutral-300"}`}><span className={`absolute top-0.5 grid h-5 w-5 place-items-center rounded-full bg-white shadow transition-all ${checked ? "left-[18px]" : "left-0.5"}`}>{checked && <Check size={11} className="text-[#0E3224]"/>}</span></span><span className="text-xs font-bold text-neutral-600">{label}</span></button>; }
