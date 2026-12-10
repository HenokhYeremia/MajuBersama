import {
  Boxes,
  Edit,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  PanelRightOpen,
  Plus,
  ShieldCheck,
  Store,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { AdminBrandsSection } from "../components/AdminBrandsSection";
import { AdminGallerySection } from "../components/AdminGallerySection";
import { AdminStats } from "../components/AdminStats";
import { AdminTestimonialsSection } from "../components/AdminTestimonialsSection";
import { CtaButton } from "../components/CtaButton";
import { logoutAdmin, useAuth } from "../hooks/useAuth";
import { useCatalog } from "../hooks/useCatalog";
import {
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  formatRupiah,
  updateCategory,
  updateProduct,
} from "../services/catalogService";
import { buildDashboardStats } from "../services/dashboardStats";
import type {
  CategoryFormValues,
  DbCategory,
  DbProduct,
  ProductFormValues,
} from "../types/catalog";

const emptyCategory: CategoryFormValues = {
  name: "",
  description: "",
};

const emptyProduct: ProductFormValues = {
  name: "",
  category_id: "",
  description: "",
  price: "",
  unit: "pcs",
  stock_status: "available",
  image_url: "",
  show_price: true,
};

const adminNavigation = [
  { id: "admin-overview", label: "Ringkasan", icon: LayoutDashboard },
  { id: "admin-categories", label: "Kategori", icon: Tags },
  { id: "admin-products", label: "Produk", icon: Boxes },
  { id: "admin-gallery", label: "Galeri", icon: Images },
  { id: "admin-testimonials", label: "Testimoni", icon: MessageSquareQuote },
  { id: "admin-brands", label: "Brand", icon: ShieldCheck },
] as const;

export function AdminDashboardPage() {
  const { loading: authLoading, session, user } = useAuth();
  const { categories, products, loading, error, refresh } = useCatalog();
  const [categoryForm, setCategoryForm] = useState<CategoryFormValues>(emptyCategory);
  const [productForm, setProductForm] = useState<ProductFormValues>(emptyProduct);
  const [editingCategory, setEditingCategory] = useState<DbCategory | null>(null);
  const [editingProduct, setEditingProduct] = useState<DbProduct | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!authLoading && !session) {
      window.location.assign("/admin/login");
    }
  }, [authLoading, session]);

  const stats = useMemo(
    () => buildDashboardStats(categories, products),
    [categories, products],
  );

  async function handleLogout() {
    await logoutAdmin();
    window.location.assign("/admin/login");
  }

  async function handleCategorySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);

    const response = editingCategory
      ? await updateCategory(editingCategory.id, categoryForm)
      : await createCategory(categoryForm);

    if (response.error) {
      setMessage(response.error.message);
    } else {
      setCategoryForm(emptyCategory);
      setEditingCategory(null);
      setMessage("Kategori berhasil disimpan.");
      await refresh();
    }

    setSaving(false);
  }

  async function handleProductSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);

    const response = editingProduct
      ? await updateProduct(editingProduct.id, productForm)
      : await createProduct(productForm);

    if (response.error) {
      setMessage(response.error.message);
    } else {
      setProductForm(emptyProduct);
      setEditingProduct(null);
      setMessage("Produk berhasil disimpan.");
      await refresh();
    }

    setSaving(false);
  }

  async function handleDeleteCategory(category: DbCategory) {
    if (!window.confirm(`Hapus kategori "${category.name}"?`)) return;
    const { error: deleteError } = await deleteCategory(category.id);
    setMessage(deleteError ? deleteError.message : "Kategori berhasil dihapus.");
    await refresh();
  }

  async function handleDeleteProduct(product: DbProduct) {
    if (!window.confirm(`Hapus produk "${product.name}"?`)) return;
    const { error: deleteError } = await deleteProduct(product.id);
    setMessage(deleteError ? deleteError.message : "Produk berhasil dihapus.");
    await refresh();
  }

  function startEditCategory(category: DbCategory) {
    setEditingCategory(category);
    setCategoryForm({
      name: category.name,
      description: category.description ?? "",
    });
  }

  function startEditProduct(product: DbProduct) {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      category_id: product.category_id ?? "",
      description: product.description ?? "",
      price: product.price === null ? "" : String(product.price),
      unit: product.unit,
      stock_status: product.stock_status,
      image_url: product.image_url ?? "",
      show_price: product.show_price,
    });
  }

  if (authLoading || !session) {
    return (
      <main className="grid min-h-screen place-items-center bg-brand-mist px-4">
        <p className="font-bold text-brand-ink">Memeriksa akses admin...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f6f3]">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-brand-ink text-white shadow-sm">
        <div className="mx-auto flex w-full max-w-[1500px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-yellow text-brand-ink">
              <Store size={22} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-brand-yellow">
                Admin Dashboard
              </p>
              <h1 className="truncate text-lg font-black sm:text-xl">TB Maju Bersama</h1>
              <p className="hidden truncate text-xs text-white/65 sm:block">{user?.email}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <CtaButton href="/" variant="secondary" className="min-h-10 px-3 py-2 sm:px-4">
              Lihat Website
            </CtaButton>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm font-extrabold text-white transition hover:bg-white/10 sm:px-4"
            >
              <LogOut size={17} aria-hidden="true" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1500px] gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:px-8 lg:py-8">
        <div className="min-w-0">
        {message ? (
          <div className="mb-6 rounded-xl border border-brand-green/15 bg-white p-4 text-sm font-bold text-brand-ink shadow-sm" role="status">
            {message}
          </div>
        ) : null}

        {error ? (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700" role="alert">
            {error}
          </div>
        ) : null}

        <AdminStats stats={stats} loading={loading} error={error} />

        <div className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <section id="admin-categories" className="scroll-mt-24 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="flex items-center gap-2 text-xl font-black text-brand-ink">
              <Plus size={20} aria-hidden="true" />
              {editingCategory ? "Edit Kategori" : "Tambah Kategori"}
            </h2>
            <form onSubmit={handleCategorySubmit} className="mt-5 space-y-4">
              <TextInput
                label="Nama kategori"
                value={categoryForm.name}
                required
                onChange={(value) => setCategoryForm({ ...categoryForm, name: value })}
              />
              <TextareaInput
                label="Deskripsi"
                value={categoryForm.description}
                onChange={(value) => setCategoryForm({ ...categoryForm, description: value })}
              />
              <FormActions
                saving={saving}
                editing={Boolean(editingCategory)}
                onCancel={() => {
                  setEditingCategory(null);
                  setCategoryForm(emptyCategory);
                }}
              />
            </form>

            <AdminTable title="Daftar Kategori" loading={loading} empty={categories.length === 0}>
              {categories.map((category) => (
                <tr key={category.id} className="border-t border-neutral-100">
                  <td className="px-3 py-3 font-bold text-brand-ink">{category.name}</td>
                  <td className="px-3 py-3 text-neutral-600">{category.description ?? "-"}</td>
                  <td className="px-3 py-3">
                    <RowActions
                      onEdit={() => startEditCategory(category)}
                      onDelete={() => void handleDeleteCategory(category)}
                    />
                  </td>
                </tr>
              ))}
            </AdminTable>
          </section>

          <section id="admin-products" className="scroll-mt-24 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="flex items-center gap-2 text-xl font-black text-brand-ink">
              <Package size={20} aria-hidden="true" />
              {editingProduct ? "Edit Produk" : "Tambah Produk"}
            </h2>
            <form onSubmit={handleProductSubmit} className="mt-5 grid gap-4 md:grid-cols-2">
              <TextInput
                label="Nama produk"
                value={productForm.name}
                required
                onChange={(value) => setProductForm({ ...productForm, name: value })}
              />
              <label className="block">
                <span className="text-sm font-bold text-brand-ink">Kategori</span>
                <select
                  value={productForm.category_id}
                  onChange={(event) =>
                    setProductForm({ ...productForm, category_id: event.target.value })
                  }
                  className="mt-2 h-11 w-full rounded-md border border-neutral-200 bg-neutral-50 px-3 text-sm font-semibold outline-none focus:border-brand-leaf focus:bg-white"
                >
                  <option value="">Tanpa kategori</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <TextInput
                label="Harga"
                type="number"
                value={productForm.price}
                onChange={(value) => setProductForm({ ...productForm, price: value })}
              />
              <TextInput
                label="Unit"
                value={productForm.unit}
                required
                onChange={(value) => setProductForm({ ...productForm, unit: value })}
              />
              <label className="block">
                <span className="text-sm font-bold text-brand-ink">Status stok</span>
                <select
                  value={productForm.stock_status}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      stock_status: event.target.value as ProductFormValues["stock_status"],
                    })
                  }
                  className="mt-2 h-11 w-full rounded-md border border-neutral-200 bg-neutral-50 px-3 text-sm font-semibold outline-none focus:border-brand-leaf focus:bg-white"
                >
                  <option value="available">Available</option>
                  <option value="out_of_stock">Out of stock</option>
                </select>
              </label>
              <TextInput
                label="Image URL"
                value={productForm.image_url}
                onChange={(value) => setProductForm({ ...productForm, image_url: value })}
              />
              <label className="flex items-center gap-3 rounded-md border border-neutral-200 bg-neutral-50 px-3 py-3 text-sm font-bold text-brand-ink">
                <input
                  type="checkbox"
                  checked={productForm.show_price}
                  onChange={(event) =>
                    setProductForm({ ...productForm, show_price: event.target.checked })
                  }
                  className="h-4 w-4 accent-brand-green"
                />
                Tampilkan harga
              </label>
              <div className="md:col-span-2">
                <TextareaInput
                  label="Deskripsi"
                  value={productForm.description}
                  onChange={(value) => setProductForm({ ...productForm, description: value })}
                />
              </div>
              <div className="md:col-span-2">
                <FormActions
                  saving={saving}
                  editing={Boolean(editingProduct)}
                  onCancel={() => {
                    setEditingProduct(null);
                    setProductForm(emptyProduct);
                  }}
                />
              </div>
            </form>

            <AdminTable title="Daftar Produk" loading={loading} empty={products.length === 0}>
              {products.map((product) => (
                <tr key={product.id} className="border-t border-neutral-100">
                  <td className="px-3 py-3 font-bold text-brand-ink">{product.name}</td>
                  <td className="px-3 py-3 text-neutral-600">
                    {product.categories?.name ?? "Tanpa kategori"}
                  </td>
                  <td className="px-3 py-3 text-neutral-600">
                    {product.show_price ? formatRupiah(product.price) : "Disembunyikan"}
                  </td>
                  <td className="px-3 py-3">
                    <span className="rounded bg-neutral-100 px-2 py-1 text-xs font-bold text-neutral-700">
                      {product.stock_status}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <RowActions
                      onEdit={() => startEditProduct(product)}
                      onDelete={() => void handleDeleteProduct(product)}
                    />
                  </td>
                </tr>
              ))}
            </AdminTable>
          </section>
        </div>

        <AdminGallerySection />
        <AdminTestimonialsSection />
        <AdminBrandsSection />
        </div>

        <aside className="hidden lg:block" aria-label="Navigasi panel admin">
          <div className="sticky top-28 rounded-2xl border border-neutral-200 bg-white p-3 shadow-sm">
            <p className="px-3 pb-3 pt-2 text-xs font-black uppercase tracking-[0.12em] text-neutral-500">
              Navigasi cepat
            </p>
            <AdminNavigationLinks />
            <div className="mt-4 rounded-xl bg-brand-mist p-4">
              <p className="text-sm font-black text-brand-ink">Butuh melihat hasil?</p>
              <p className="mt-1 text-xs leading-5 text-neutral-600">
                Buka katalog publik untuk memastikan perubahan tampil dengan benar.
              </p>
              <a href="/" className="mt-3 inline-flex items-center gap-2 text-sm font-black text-brand-green hover:text-brand-leaf">
                Buka website
                <PanelRightOpen size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </aside>
      </div>

      <button
        type="button"
        onClick={() => setMobileMenuOpen(true)}
        aria-expanded={mobileMenuOpen}
        aria-controls="admin-mobile-navigation"
        className="fixed bottom-5 right-5 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-green px-5 py-3 text-sm font-black text-white shadow-xl transition hover:bg-brand-leaf lg:hidden"
      >
        <Menu size={19} aria-hidden="true" />
        Menu admin
      </button>

      {mobileMenuOpen ? (
        <>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Tutup menu admin"
            className="fixed inset-0 z-40 bg-brand-ink/40 backdrop-blur-[2px] lg:hidden"
          />
          <aside
            id="admin-mobile-navigation"
            aria-label="Navigasi panel admin"
            className="fixed inset-y-0 right-0 z-50 flex w-[min(88vw,21rem)] flex-col border-l border-neutral-200 bg-white p-5 shadow-2xl lg:hidden"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.12em] text-brand-leaf">Panel</p>
                <h2 className="mt-1 text-xl font-black text-brand-ink">Menu admin</h2>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu"
                className="grid h-10 w-10 place-items-center rounded-xl border border-neutral-200 text-brand-ink hover:bg-brand-mist"
              >
                <X size={19} aria-hidden="true" />
              </button>
            </div>
            <AdminNavigationLinks onNavigate={() => setMobileMenuOpen(false)} />
            <a href="/" className="mt-auto rounded-xl bg-brand-green px-4 py-3 text-center text-sm font-black text-white hover:bg-brand-leaf">
              Lihat Website
            </a>
          </aside>
        </>
      ) : null}
    </main>
  );
}

function AdminNavigationLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="space-y-1" aria-label="Bagian dashboard">
      {adminNavigation.map(({ id, label, icon: Icon }) => (
        <a
          key={id}
          href={`#${id}`}
          onClick={onNavigate}
          className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-bold text-neutral-700 transition hover:bg-brand-mist hover:text-brand-green focus-visible:bg-brand-mist"
        >
          <Icon size={18} className="shrink-0 text-brand-green" aria-hidden="true" />
          {label}
        </a>
      ))}
    </nav>
  );
}

function TextInput({
  label,
  value,
  onChange,
  required,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-brand-ink">{label}</span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-11 w-full rounded-md border border-neutral-200 bg-neutral-50 px-3 text-sm font-semibold outline-none focus:border-brand-leaf focus:bg-white"
      />
    </label>
  );
}

function TextareaInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-brand-ink">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={3}
        className="mt-2 w-full rounded-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm font-semibold outline-none focus:border-brand-leaf focus:bg-white"
      />
    </label>
  );
}

function FormActions({
  saving,
  editing,
  onCancel,
}: {
  saving: boolean;
  editing: boolean;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="submit"
        disabled={saving}
        className="min-h-11 rounded-md bg-brand-green px-4 py-2 text-sm font-extrabold text-white transition hover:bg-brand-leaf disabled:bg-neutral-300"
      >
        {saving ? "Menyimpan..." : editing ? "Update" : "Simpan"}
      </button>
      {editing ? (
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 rounded-md border border-neutral-300 px-4 py-2 text-sm font-extrabold text-brand-ink"
        >
          Batal
        </button>
      ) : null}
    </div>
  );
}

function AdminTable({
  title,
  loading,
  empty,
  children,
}: {
  title: string;
  loading: boolean;
  empty: boolean;
  children: ReactNode;
}) {
  return (
    <div className="mt-8">
      <h3 className="mb-3 font-black text-brand-ink">{title}</h3>
      <div className="overflow-x-auto rounded-md border border-neutral-200">
        <table className="w-full min-w-[560px] text-left text-sm">
          <tbody>
            {loading ? (
              <tr>
                <td className="px-3 py-5 text-neutral-600">Memuat data...</td>
              </tr>
            ) : empty ? (
              <tr>
                <td className="px-3 py-5 text-neutral-600">Belum ada data.</td>
              </tr>
            ) : (
              children
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RowActions({
  onEdit,
  onDelete,
}: {
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={onEdit}
        className="grid h-9 w-9 place-items-center rounded-md border border-neutral-200 text-brand-green hover:bg-brand-mist"
        aria-label="Edit"
      >
        <Edit size={16} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="grid h-9 w-9 place-items-center rounded-md border border-red-200 text-red-700 hover:bg-red-50"
        aria-label="Hapus"
      >
        <Trash2 size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
