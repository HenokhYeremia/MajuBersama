import { LoaderCircle, Link2, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { uploadImage } from "../services/uploadService";

type ImageUploaderProps = {
  value: string;
  onChange: (url: string) => void;
  label?: string;
};

export function ImageUploader({ value, onChange, label = "Gambar" }: ImageUploaderProps) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState("");

  async function handleFile(file?: File) {
    if (!file) return;
    setError(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Pilih gambar JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 3 MB.");
      return;
    }
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    const result = await uploadImage(file);
    setUploading(false);
    if (result.error || !result.data?.url) {
      setError(result.error?.message ?? "Upload gagal. Gunakan URL gambar sebagai alternatif.");
      return;
    }
    onChange(result.data.url);
  }

  const image = preview || value;
  return <div className="space-y-3"><span className="block text-sm font-bold text-brand-ink">{label}</span><button type="button" onClick={() => input.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); void handleFile(event.dataTransfer.files[0]); }} className="flex min-h-32 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-neutral-300 bg-[#F6F7F2] px-4 py-5 text-center text-sm font-bold text-neutral-600 hover:border-brand-green"><input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => { void handleFile(event.target.files?.[0]); event.currentTarget.value = ""; }}/>{uploading ? <LoaderCircle className="animate-spin text-brand-green"/> : <Upload className="text-brand-green"/>}<span>{uploading ? "Mengunggah gambar…" : "Pilih gambar atau tarik file ke sini"}</span><span className="text-xs font-medium text-neutral-500">JPG, PNG, WebP · Maksimal 3 MB</span></button>{image && <div className="relative overflow-hidden rounded-xl border border-neutral-200 bg-white"><img src={image} alt="Preview gambar" className="h-40 w-full object-contain"/><button type="button" onClick={() => { setPreview(""); onChange(""); }} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white shadow" aria-label="Hapus gambar"><X size={16}/></button></div>}<label className="block"><span className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-neutral-600"><Link2 size={14}/> Atau masukkan URL gambar</span><input type="url" value={value} onChange={(event) => { setPreview(""); onChange(event.target.value); setError(null); }} placeholder="https://…" className="h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-brand-green"/></label>{error && <p role="alert" className="text-xs font-semibold text-red-700">{error}</p>}</div>;
}
