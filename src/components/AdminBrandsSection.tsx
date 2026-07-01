import { Edit, ShieldCheck, Trash2 } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";
import { useBrands } from "../hooks/useBrands";
import { createBrand, deleteBrand, updateBrand } from "../services/brandService";
import type { BrandFormValues, DbBrand } from "../types/catalog";

const emptyBrandForm: BrandFormValues = {
  brand_name: "",
  description: "",
  logo_url: "",
  website_url: "",
};

export function AdminBrandsSection() {
  const { items, loading, error, refresh } = useBrands();
  const [form, setForm] = useState<BrandFormValues>(emptyBrandForm);
  const [editingItem, setEditingItem] = useState<DbBrand | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);

    const response = editingItem
      ? await updateBrand(editingItem.id, form)
      : await createBrand(form);

    if (response.error) {
      setMessage(response.error.message);
    } else {
      setMessage("Brand berhasil disimpan.");
      setEditingItem(null);
      setForm(emptyBrandForm);
      await refresh();
    }

    setSaving(false);
  }

  async function handleDelete(item: DbBrand) {
    if (!window.confirm(`Hapus brand "${item.brand_name}"?`)) return;
    const response = await deleteBrand(item.id);
    setMessage(response.error ? response.error.message : "Brand berhasil dihapus.");
    await refresh();
  }

  function startEdit(item: DbBrand) {
    setEditingItem(item);
    setForm({
      brand_name: item.brand_name,
      description: item.description ?? "",
      logo_url: item.logo_url ?? "",
      website_url: item.website_url ?? "",
    });
  }

  return (
    <section id="admin-brands" className="mt-8 rounded-md border border-neutral-200 bg-white p-5 shadow-sm">
      <h2 className="flex items-center gap-2 text-xl font-black text-brand-ink">
        <ShieldCheck size={20} aria-hidden="true" />
        {editingItem ? "Edit Brand" : "Tambah Brand"}
      </h2>
      <p className="mt-2 text-sm leading-6 text-neutral-600">
        Simpan brand produk atau supplier partner yang ingin ditampilkan ke pelanggan.
      </p>

      {message ? (
        <div className="mt-5 rounded-md border border-neutral-200 bg-brand-mist p-3 text-sm font-bold text-brand-ink">
          {message}
        </div>
      ) : null}

      {error ? (
        <div className="mt-5 rounded-md border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-700">
          {error}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-sm font-bold text-brand-ink">Nama brand</span>
          <input
            required
            value={form.brand_name}
            onChange={(event) => setForm({ ...form, brand_name: event.target.value })}
            className="mt-2 h-11 w-full rounded-md border border-neutral-200 bg-neutral-50 px-3 text-sm font-semibold outline-none focus:border-brand-leaf focus:bg-white"
          />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-brand-ink">Website URL</span>
          <input
            value={form.website_url}
            onChange={(event) => setForm({ ...form, website_url: event.target.value })}
            className="mt-2 h-11 w-full rounded-md border border-neutral-200 bg-neutral-50 px-3 text-sm font-semibold outline-none focus:border-brand-leaf focus:bg-white"
          />
        </label>
        <label className="block md:col-span-2">
          <span className="text-sm font-bold text-brand-ink">Logo URL</span>
          <input
            value={form.logo_url}
            onChange={(event) => setForm({ ...form, logo_url: event.target.value })}
            className="mt-2 h-11 w-full rounded-md border border-neutral-200 bg-neutral-50 px-3 text-sm font-semibold outline-none focus:border-brand-leaf focus:bg-white"
          />
        </label>
        <label className="block md:col-span-2">
          <span className="text-sm font-bold text-brand-ink">Deskripsi</span>
          <textarea
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            rows={3}
            className="mt-2 w-full rounded-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm font-semibold outline-none focus:border-brand-leaf focus:bg-white"
          />
        </label>
        <div className="flex flex-wrap gap-3 md:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="min-h-11 rounded-md bg-brand-green px-4 py-2 text-sm font-extrabold text-white transition hover:bg-brand-leaf disabled:bg-neutral-300"
          >
            {saving ? "Menyimpan..." : editingItem ? "Update Brand" : "Simpan Brand"}
          </button>
          {editingItem ? (
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setForm(emptyBrandForm);
              }}
              className="min-h-11 rounded-md border border-neutral-300 px-4 py-2 text-sm font-extrabold text-brand-ink"
            >
              Batal
            </button>
          ) : null}
        </div>
      </form>

      <div className="mt-8">
        <h3 className="mb-3 font-black text-brand-ink">Daftar Brand</h3>
        <div className="overflow-x-auto rounded-md border border-neutral-200">
          <table className="w-full min-w-[720px] text-left text-sm">
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-3 py-5 text-neutral-600">Memuat brand...</td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td className="px-3 py-5 text-neutral-600">Belum ada brand.</td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="border-t border-neutral-100">
                    <td className="px-3 py-3 font-bold text-brand-ink">{item.brand_name}</td>
                    <td className="px-3 py-3 text-neutral-600">{item.description ?? "-"}</td>
                    <td className="px-3 py-3 text-neutral-600">{item.website_url ?? "-"}</td>
                    <td className="px-3 py-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="grid h-9 w-9 place-items-center rounded-md border border-neutral-200 text-brand-green hover:bg-brand-mist"
                          aria-label="Edit brand"
                        >
                          <Edit size={16} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(item)}
                          className="grid h-9 w-9 place-items-center rounded-md border border-red-200 text-red-700 hover:bg-red-50"
                          aria-label="Hapus brand"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
