import { MessageCircle, ShoppingBag, Trash2, X } from "lucide-react";
import type { InquiryItem } from "../hooks/useInquiry";

type InquiryModalProps = {
  items: InquiryItem[];
  message: string;
  whatsappUrl: string;
  onClose: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
};

export function InquiryModal({
  items,
  message,
  whatsappUrl,
  onClose,
  onRemove,
  onClear,
}: InquiryModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 px-4 py-6">
      <div className="mx-auto flex max-h-full w-full max-w-xl flex-col overflow-hidden rounded-md bg-white shadow-soft">
        <div className="flex items-start justify-between gap-4 border-b border-neutral-200 p-5">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.12em] text-brand-leaf">
              Inquiry Produk
            </p>
            <h2 className="mt-1 text-2xl font-black text-brand-ink">
              Produk yang ingin ditanyakan
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-neutral-200 text-brand-ink hover:bg-brand-mist"
            aria-label="Tutup inquiry"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto p-5">
          {items.length > 0 ? (
            <div className="space-y-3">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 rounded-md border border-neutral-200 bg-brand-mist p-3"
                >
                  <div className="flex gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded bg-brand-green text-sm font-black text-brand-yellow">
                      {index + 1}
                    </span>
                    <p className="pt-1 text-sm font-black text-brand-ink">{item.name}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-red-200 text-red-700 hover:bg-red-50"
                    aria-label={`Hapus ${item.name}`}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-md border border-dashed border-neutral-300 p-8 text-center">
              <ShoppingBag className="mx-auto text-brand-green" size={34} aria-hidden="true" />
              <p className="mt-3 font-black text-brand-ink">Belum ada produk.</p>
            </div>
          )}

          {items.length > 0 ? (
            <div className="mt-5 rounded-md border border-neutral-200 bg-white p-4">
              <p className="mb-2 text-sm font-black text-brand-ink">Pesan WhatsApp</p>
              <pre className="whitespace-pre-wrap rounded-md bg-neutral-50 p-3 text-sm leading-6 text-neutral-700">
                {message}
              </pre>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 border-t border-neutral-200 p-5 sm:flex-row">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-extrabold transition ${
              items.length > 0
                ? "bg-brand-green text-white hover:bg-brand-leaf"
                : "pointer-events-none bg-neutral-300 text-neutral-600"
            }`}
          >
            <MessageCircle size={18} aria-hidden="true" />
            Tanya via WhatsApp
          </a>
          <button
            type="button"
            onClick={onClear}
            disabled={items.length === 0}
            className="min-h-12 rounded-md border border-neutral-300 px-5 py-3 text-sm font-extrabold text-brand-ink transition hover:bg-brand-mist disabled:cursor-not-allowed disabled:text-neutral-400"
          >
            Kosongkan
          </button>
        </div>
      </div>
    </div>
  );
}
