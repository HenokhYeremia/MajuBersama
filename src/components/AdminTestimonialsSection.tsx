import { MessageSquareQuote, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { ImageUploader } from "./ImageUploader";
import { useTestimonials } from "../hooks/useTestimonials";
import { createTestimonial, deleteTestimonial, updateTestimonial, updateTestimonialVisibility } from "../services/testimonialService";
import type { DbTestimonial, TestimonialFormValues } from "../types/catalog";

const blankForm: TestimonialFormValues = { customer_name: "", role: "", comment: "", rating: "5", photo_url: "" };

export function AdminTestimonialsSection() {
  const { items, loading, error, refresh } = useTestimonials(true);
  const [form, setForm] = useState(blankForm);
  const [editing, setEditing] = useState<DbTestimonial | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  function startNew() { setForm(blankForm); setEditing(null); setOpen(true); }
  function startEdit(item: DbTestimonial) {
    setEditing(item);
    setForm({ customer_name: item.customer_name, role: item.role ?? "", comment: item.comment, rating: String(item.rating), photo_url: item.photo_url ?? "" });
    setOpen(true);
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setNotice(null);
    const result = editing ? await updateTestimonial(editing.id, form) : await createTestimonial(form);
    setSaving(false);
    if (result.error) { setNotice(result.error.message); return; }
    setOpen(false); setNotice(editing ? "Testimoni diperbarui." : "Testimoni ditambahkan."); await refresh();
  }
  async function toggle(item: DbTestimonial) {
    const result = await updateTestimonialVisibility(item.id, !item.is_visible);
    setNotice(result.error?.message ?? `Testimoni ${item.is_visible ? "disembunyikan" : "ditampilkan"}.`);
    if (!result.error) await refresh();
  }
  async function remove(item: DbTestimonial) {
    if (!window.confirm(`Hapus testimoni “${item.customer_name}”?`)) return;
    const result = await deleteTestimonial(item.id);
    setNotice(result.error?.message ?? "Testimoni dihapus.");
    if (!result.error) await refresh();
  }

  return <section id="admin-testimonials" className="space-y-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-black">Ulasan pelanggan</h2><p className="mt-1 text-sm text-neutral-500">Atur ulasan dan visibilitas di website.</p></div><button onClick={startNew} className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#0E3224] px-4 text-sm font-extrabold text-white"><Plus size={17}/>Tambah Testimoni</button></div>{notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900">{notice}</p>}{error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-800">{error}</p>}
    {loading ? <div className="grid gap-4 md:grid-cols-2">{[1,2].map((key) => <div key={key} className="h-48 animate-pulse rounded-2xl bg-white"/>)}</div> : items.length === 0 ? <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center"><MessageSquareQuote className="mx-auto text-brand-green"/><p className="mt-3 font-bold">Belum ada testimoni.</p></div> : <div className="grid gap-4 xl:grid-cols-2">{items.map((item) => <article key={item.id} className={`rounded-2xl border bg-white p-5 shadow-sm ${item.is_visible ? "border-neutral-200/80" : "border-dashed border-neutral-300 opacity-75"}`}><div className="flex items-start gap-3"><div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-[#F6F7F2] text-lg font-black text-brand-green">{item.photo_url ? <img src={item.photo_url} alt="" className="h-full w-full object-cover"/> : item.customer_name.slice(0,1).toUpperCase()}</div><div className="min-w-0 flex-1"><h3 className="truncate font-black">{item.customer_name}</h3><p className="text-xs text-neutral-500">{item.role || "Pelanggan"}</p><div className="mt-1 flex text-[#F5C400]">{Array.from({length: 5}, (_, index) => <Star key={index} size={14} fill={index < item.rating ? "currentColor" : "none"}/>)}</div></div><div className="flex gap-1"><button onClick={() => startEdit(item)} className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-200 text-brand-green" aria-label="Edit testimoni"><Pencil size={15}/></button><button onClick={() => void remove(item)} className="grid h-9 w-9 place-items-center rounded-lg border border-red-200 text-red-700" aria-label="Hapus testimoni"><Trash2 size={15}/></button></div></div><p className="mt-4 line-clamp-3 text-sm leading-6 text-neutral-700">“{item.comment}”</p><div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-4"><span className={`text-xs font-bold ${item.is_visible ? "text-emerald-700" : "text-neutral-500"}`}>{item.is_visible ? "Tampil di website" : "Disembunyikan"}</span><button role="switch" aria-checked={item.is_visible} onClick={() => void toggle(item)} className={`relative h-6 w-11 rounded-full transition ${item.is_visible ? "bg-[#0E3224]" : "bg-neutral-300"}`} aria-label={`${item.is_visible ? "Sembunyikan" : "Tampilkan"} testimoni`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${item.is_visible ? "left-[22px]" : "left-0.5"}`}/></button></div></article>)}</div>}
    {open && <div className="fixed inset-0 z-[60] flex justify-end bg-[#0E3224]/45 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="testimonial-title" className="flex h-full w-full max-w-xl flex-col bg-[#F6F7F2]"><header className="flex items-center justify-between border-b bg-white px-5 py-4"><div><h2 id="testimonial-title" className="text-xl font-black">{editing ? "Edit Testimoni" : "Tambah Testimoni"}</h2><p className="mt-1 text-sm text-neutral-500">Kelola ulasan pelanggan.</p></div><button onClick={() => setOpen(false)} aria-label="Tutup" className="grid h-10 w-10 place-items-center rounded-xl border"><X size={18}/></button></header><form id="testimonial-form" onSubmit={(event) => void save(event)} className="flex-1 space-y-4 overflow-y-auto p-5"><label className="block text-sm font-bold">Nama pelanggan<input required value={form.customer_name} onChange={(event) => setForm({...form, customer_name:event.target.value})} className="mt-1.5 h-11 w-full rounded-xl border px-3"/></label><label className="block text-sm font-bold">Pekerjaan / peran<input value={form.role} onChange={(event) => setForm({...form, role:event.target.value})} className="mt-1.5 h-11 w-full rounded-xl border px-3"/></label><label className="block text-sm font-bold">Rating<select value={form.rating} onChange={(event) => setForm({...form, rating:event.target.value})} className="mt-1.5 h-11 w-full rounded-xl border px-3">{[5,4,3,2,1].map((rating) => <option key={rating}>{rating}</option>)}</select></label><ImageUploader label="Foto pelanggan (opsional)" value={form.photo_url} onChange={(photo_url) => setForm({...form, photo_url})}/><label className="block text-sm font-bold">Ulasan<textarea required minLength={5} rows={5} value={form.comment} onChange={(event) => setForm({...form, comment:event.target.value})} className="mt-1.5 w-full rounded-xl border p-3"/></label></form><footer className="flex justify-end gap-3 border-t bg-white p-4"><button onClick={() => setOpen(false)} className="h-11 rounded-xl border px-4 text-sm font-bold">Batal</button><button form="testimonial-form" disabled={saving} className="h-11 rounded-xl bg-[#0E3224] px-5 text-sm font-extrabold text-white disabled:opacity-50">{saving ? "Menyimpan…" : "Simpan Testimoni"}</button></footer></section></div>}
  </section>;
}
