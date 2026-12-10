import { ImagePlus, Pencil, Plus, Trash2, X } from "lucide-react";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { ImageUploader } from "./ImageUploader";
import { useGallery } from "../hooks/useGallery";
import { createGalleryItem, deleteGalleryItem, galleryCategories, updateGalleryItem } from "../services/galleryService";
import type { DbGalleryItem, GalleryFormValues } from "../types/catalog";

const emptyForm: GalleryFormValues = { title: "", category: "Toko", description: "", image_url: "" };

export function AdminGallerySection({ openCreate = false, onCreateOpened }: { openCreate?: boolean; onCreateOpened?: () => void }) {
  const { items, loading, error, refresh } = useGallery();
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<DbGalleryItem | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  useEffect(() => {
    if (!openCreate) return;
    setForm(emptyForm);
    setEditing(null);
    setOpen(true);
    onCreateOpened?.();
  }, [openCreate, onCreateOpened]);

  function startNew() { setForm(emptyForm); setEditing(null); setOpen(true); }
  function startEdit(item: DbGalleryItem) {
    setForm({ title: item.title, category: item.category ?? "Lainnya", description: item.description ?? "", image_url: item.image_url ?? "" });
    setEditing(item); setOpen(true);
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setNotice(null);
    const result = editing ? await updateGalleryItem(editing.id, form) : await createGalleryItem(form);
    setSaving(false);
    if (result.error) { setNotice(result.error.message); return; }
    setOpen(false); setNotice(editing ? "Foto galeri diperbarui." : "Foto berhasil ditambahkan."); await refresh();
  }
  async function remove(item: DbGalleryItem) {
    if (!window.confirm(`Hapus foto “${item.title}”?`)) return;
    const result = await deleteGalleryItem(item.id);
    setNotice(result.error?.message ?? "Foto galeri dihapus.");
    if (!result.error) await refresh();
  }

  return <section id="admin-gallery" className="space-y-5">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-black">Galeri toko</h2><p className="mt-1 text-sm text-neutral-500">Foto toko, armada, produk, dan dokumentasi proyek.</p></div><button onClick={startNew} className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#0E3224] px-4 text-sm font-extrabold text-white"><Plus size={17}/>Tambah Foto</button></div>
    {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900">{notice}</p>}
    {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-800">{error}</p>}
    {loading ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[1,2,3].map((key) => <div key={key} className="h-64 animate-pulse rounded-2xl bg-white"/>)}</div> : items.length === 0 ? <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center"><ImagePlus className="mx-auto text-brand-green"/><p className="mt-3 font-bold">Belum ada foto galeri.</p><button onClick={startNew} className="mt-3 text-sm font-extrabold text-brand-green">Tambahkan foto pertama</button></div> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map((item) => <article key={item.id} className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm"><div className="h-52 bg-[#F6F7F2]">{item.image_url ? <img src={item.image_url} alt={item.title} className="h-full w-full object-cover"/> : <div className="grid h-full place-items-center text-neutral-400"><ImagePlus size={32}/></div>}</div><div className="p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><span className="rounded-full bg-[#F6F7F2] px-2.5 py-1 text-[11px] font-extrabold text-neutral-600">{item.category ?? "Lainnya"}</span><h3 className="mt-2 truncate font-black">{item.title}</h3><p className="mt-1 line-clamp-2 min-h-10 text-sm text-neutral-500">{item.description || "Tidak ada keterangan."}</p></div><div className="flex gap-1"><button onClick={() => startEdit(item)} className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-200 text-brand-green" aria-label="Edit foto"><Pencil size={15}/></button><button onClick={() => void remove(item)} className="grid h-9 w-9 place-items-center rounded-lg border border-red-200 text-red-700" aria-label="Hapus foto"><Trash2 size={15}/></button></div></div></div></article>)}</div>}
    {open && <div className="fixed inset-0 z-[60] flex justify-end bg-[#0E3224]/45 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="gallery-title" className="flex h-full w-full max-w-xl flex-col bg-[#F6F7F2]"><header className="flex items-center justify-between border-b bg-white px-5 py-4"><div><h2 id="gallery-title" className="text-xl font-black">{editing ? "Edit Foto" : "Tambah Foto"}</h2><p className="mt-1 text-sm text-neutral-500">Tambahkan foto ke website toko.</p></div><button onClick={() => setOpen(false)} aria-label="Tutup" className="grid h-10 w-10 place-items-center rounded-xl border"><X size={18}/></button></header><form id="gallery-form" onSubmit={(event) => void save(event)} className="flex-1 space-y-4 overflow-y-auto p-5"><label className="block text-sm font-bold">Judul / caption<input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="mt-1.5 h-11 w-full rounded-xl border px-3 outline-none focus:border-brand-green"/></label><label className="block text-sm font-bold">Kategori<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as GalleryFormValues["category"] })} className="mt-1.5 h-11 w-full rounded-xl border px-3 outline-none focus:border-brand-green">{galleryCategories.map((category) => <option key={category}>{category}</option>)}</select></label><ImageUploader label="Foto Galeri" value={form.image_url} onChange={(image_url) => setForm({ ...form, image_url })}/><label className="block text-sm font-bold">Keterangan<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={3} className="mt-1.5 w-full rounded-xl border p-3 outline-none focus:border-brand-green"/></label></form><footer className="flex justify-end gap-3 border-t bg-white p-4"><button type="button" onClick={() => setOpen(false)} className="h-11 rounded-xl border px-4 text-sm font-bold">Batal</button><button form="gallery-form" disabled={saving} className="h-11 rounded-xl bg-[#0E3224] px-5 text-sm font-extrabold text-white disabled:opacity-50">{saving ? "Menyimpan…" : "Simpan Foto"}</button></footer></section></div>}
  </section>;
}
