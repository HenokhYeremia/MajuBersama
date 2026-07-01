import { Edit, MessageSquareQuote, Trash2 } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";
import { useTestimonials } from "../hooks/useTestimonials";
import {
  createTestimonial,
  deleteTestimonial,
  updateTestimonial,
} from "../services/testimonialService";
import type { DbTestimonial, TestimonialFormValues } from "../types/catalog";

const emptyTestimonialForm: TestimonialFormValues = {
  customer_name: "",
  role: "",
  comment: "",
  rating: "5",
  photo_url: "",
};

export function AdminTestimonialsSection() {
  const { items, loading, error, refresh } = useTestimonials();
  const [form, setForm] = useState<TestimonialFormValues>(emptyTestimonialForm);
  const [editingItem, setEditingItem] = useState<DbTestimonial | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);

    const response = editingItem
      ? await updateTestimonial(editingItem.id, form)
      : await createTestimonial(form);

    if (response.error) {
      setMessage(response.error.message);
    } else {
      setMessage("Testimoni berhasil disimpan.");
      setEditingItem(null);
      setForm(emptyTestimonialForm);
      await refresh();
    }

    setSaving(false);
  }

  async function handleDelete(item: DbTestimonial) {
    if (!window.confirm(`Hapus testimoni "${item.customer_name}"?`)) return;
    const response = await deleteTestimonial(item.id);
    setMessage(response.error ? response.error.message : "Testimoni berhasil dihapus.");
    await refresh();
  }

  function startEdit(item: DbTestimonial) {
    setEditingItem(item);
    setForm({
      customer_name: item.customer_name,
      role: item.role ?? "",
      comment: item.comment,
      rating: String(item.rating),
      photo_url: item.photo_url ?? "",
    });
  }

  return (
    <section id="admin-testimonials" className="mt-8 rounded-md border border-neutral-200 bg-white p-5 shadow-sm">
      <h2 className="flex items-center gap-2 text-xl font-black text-brand-ink">
        <MessageSquareQuote size={20} aria-hidden="true" />
        {editingItem ? "Edit Testimoni" : "Tambah Testimoni"}
      </h2>
      <p className="mt-2 text-sm leading-6 text-neutral-600">
        Simpan ulasan pelanggan untuk ditampilkan di homepage dan halaman testimoni.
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
          <span className="text-sm font-bold text-brand-ink">Nama pelanggan</span>
          <input
            required
            value={form.customer_name}
            onChange={(event) => setForm({ ...form, customer_name: event.target.value })}
            className="mt-2 h-11 w-full rounded-md border border-neutral-200 bg-neutral-50 px-3 text-sm font-semibold outline-none focus:border-brand-leaf focus:bg-white"
          />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-brand-ink">Role / pekerjaan</span>
          <input
            value={form.role}
            onChange={(event) => setForm({ ...form, role: event.target.value })}
            className="mt-2 h-11 w-full rounded-md border border-neutral-200 bg-neutral-50 px-3 text-sm font-semibold outline-none focus:border-brand-leaf focus:bg-white"
          />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-brand-ink">Rating</span>
          <select
            value={form.rating}
            onChange={(event) => setForm({ ...form, rating: event.target.value })}
            className="mt-2 h-11 w-full rounded-md border border-neutral-200 bg-neutral-50 px-3 text-sm font-semibold outline-none focus:border-brand-leaf focus:bg-white"
          >
            {[5, 4, 3, 2, 1].map((rating) => (
              <option key={rating} value={rating}>
                {rating}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-bold text-brand-ink">Photo URL</span>
          <input
            value={form.photo_url}
            onChange={(event) => setForm({ ...form, photo_url: event.target.value })}
            className="mt-2 h-11 w-full rounded-md border border-neutral-200 bg-neutral-50 px-3 text-sm font-semibold outline-none focus:border-brand-leaf focus:bg-white"
          />
        </label>
        <label className="block md:col-span-2">
          <span className="text-sm font-bold text-brand-ink">Komentar</span>
          <textarea
            required
            value={form.comment}
            onChange={(event) => setForm({ ...form, comment: event.target.value })}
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
            {saving ? "Menyimpan..." : editingItem ? "Update Testimoni" : "Simpan Testimoni"}
          </button>
          {editingItem ? (
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setForm(emptyTestimonialForm);
              }}
              className="min-h-11 rounded-md border border-neutral-300 px-4 py-2 text-sm font-extrabold text-brand-ink"
            >
              Batal
            </button>
          ) : null}
        </div>
      </form>

      <div className="mt-8">
        <h3 className="mb-3 font-black text-brand-ink">Daftar Testimoni</h3>
        <div className="overflow-x-auto rounded-md border border-neutral-200">
          <table className="w-full min-w-[760px] text-left text-sm">
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-3 py-5 text-neutral-600">Memuat testimoni...</td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td className="px-3 py-5 text-neutral-600">Belum ada testimoni.</td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="border-t border-neutral-100">
                    <td className="px-3 py-3 font-bold text-brand-ink">{item.customer_name}</td>
                    <td className="px-3 py-3 text-neutral-600">{item.role ?? "Pelanggan"}</td>
                    <td className="px-3 py-3 text-neutral-600">{item.rating}/5</td>
                    <td className="px-3 py-3 text-neutral-600">{item.comment}</td>
                    <td className="px-3 py-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="grid h-9 w-9 place-items-center rounded-md border border-neutral-200 text-brand-green hover:bg-brand-mist"
                          aria-label="Edit testimoni"
                        >
                          <Edit size={16} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(item)}
                          className="grid h-9 w-9 place-items-center rounded-md border border-red-200 text-red-700 hover:bg-red-50"
                          aria-label="Hapus testimoni"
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
