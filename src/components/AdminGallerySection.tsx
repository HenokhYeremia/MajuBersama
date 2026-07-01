import { Edit, ImagePlus, Trash2 } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";
import { useGallery } from "../hooks/useGallery";
import {
  createGalleryItem,
  deleteGalleryItem,
  galleryCategories,
  updateGalleryItem,
} from "../services/galleryService";
import type { DbGalleryItem, GalleryFormValues } from "../types/catalog";

const emptyGalleryForm: GalleryFormValues = {
  title: "",
  category: "Toko",
  description: "",
  image_url: "",
};

export function AdminGallerySection() {
  const { items, loading, error, refresh } = useGallery();
  const [form, setForm] = useState<GalleryFormValues>(emptyGalleryForm);
  const [editingItem, setEditingItem] = useState<DbGalleryItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);

    const response = editingItem
      ? await updateGalleryItem(editingItem.id, form)
      : await createGalleryItem(form);

    if (response.error) {
      setMessage(response.error.message);
    } else {
      setMessage("Galeri berhasil disimpan.");
      setEditingItem(null);
      setForm(emptyGalleryForm);
      await refresh();
    }

    setSaving(false);
  }

  async function handleDelete(item: DbGalleryItem) {
    if (!window.confirm(`Hapus foto "${item.title}"?`)) return;
    const response = await deleteGalleryItem(item.id);
    setMessage(response.error ? response.error.message : "Galeri berhasil dihapus.");
    await refresh();
  }

  function startEdit(item: DbGalleryItem) {
    setEditingItem(item);
    setForm({
      title: item.title,
      category: item.category ?? "Lainnya",
      description: item.description ?? "",
      image_url: item.image_url ?? "",
    });
  }

  return (
    <section id="admin-gallery" className="mt-8 rounded-md border border-neutral-200 bg-white p-5 shadow-sm">
      <h2 className="flex items-center gap-2 text-xl font-black text-brand-ink">
        <ImagePlus size={20} aria-hidden="true" />
        {editingItem ? "Edit Galeri" : "Tambah Galeri"}
      </h2>
      <p className="mt-2 text-sm leading-6 text-neutral-600">
        Masukkan URL gambar secara manual untuk foto toko, produk, proyek, renovasi, atau lainnya.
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
          <span className="text-sm font-bold text-brand-ink">Judul</span>
          <input
            required
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            className="mt-2 h-11 w-full rounded-md border border-neutral-200 bg-neutral-50 px-3 text-sm font-semibold outline-none focus:border-brand-leaf focus:bg-white"
          />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-brand-ink">Kategori</span>
          <select
            value={form.category}
            onChange={(event) =>
              setForm({ ...form, category: event.target.value as GalleryFormValues["category"] })
            }
            className="mt-2 h-11 w-full rounded-md border border-neutral-200 bg-neutral-50 px-3 text-sm font-semibold outline-none focus:border-brand-leaf focus:bg-white"
          >
            {galleryCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label className="block md:col-span-2">
          <span className="text-sm font-bold text-brand-ink">Image URL</span>
          <input
            value={form.image_url}
            onChange={(event) => setForm({ ...form, image_url: event.target.value })}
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
            {saving ? "Menyimpan..." : editingItem ? "Update Galeri" : "Simpan Galeri"}
          </button>
          {editingItem ? (
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setForm(emptyGalleryForm);
              }}
              className="min-h-11 rounded-md border border-neutral-300 px-4 py-2 text-sm font-extrabold text-brand-ink"
            >
              Batal
            </button>
          ) : null}
        </div>
      </form>

      <div className="mt-8">
        <h3 className="mb-3 font-black text-brand-ink">Daftar Galeri</h3>
        <div className="overflow-x-auto rounded-md border border-neutral-200">
          <table className="w-full min-w-[720px] text-left text-sm">
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-3 py-5 text-neutral-600">Memuat galeri...</td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td className="px-3 py-5 text-neutral-600">Belum ada galeri.</td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="border-t border-neutral-100">
                    <td className="px-3 py-3">
                      <img
                        src={item.image_url || "/images/gallery-storefront.svg"}
                        alt={item.title}
                        className="h-14 w-20 rounded-md object-cover"
                        width="80"
                        height="56"
                        loading="lazy"
                        decoding="async"
                      />
                    </td>
                    <td className="px-3 py-3 font-bold text-brand-ink">{item.title}</td>
                    <td className="px-3 py-3 text-neutral-600">{item.category ?? "Lainnya"}</td>
                    <td className="px-3 py-3 text-neutral-600">{item.description ?? "-"}</td>
                    <td className="px-3 py-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="grid h-9 w-9 place-items-center rounded-md border border-neutral-200 text-brand-green hover:bg-brand-mist"
                          aria-label="Edit galeri"
                        >
                          <Edit size={16} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(item)}
                          className="grid h-9 w-9 place-items-center rounded-md border border-red-200 text-red-700 hover:bg-red-50"
                          aria-label="Hapus galeri"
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
