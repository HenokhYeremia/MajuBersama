import { MessageSquareQuote, Star } from "lucide-react";
import { useMemo } from "react";
import { LoadingSkeleton } from "./LoadingSkeleton";
import { useTestimonials } from "../hooks/useTestimonials";

type TestimonialGridProps = {
  limit?: number;
};

export function TestimonialGrid({ limit }: TestimonialGridProps) {
  const { items, loading, error } = useTestimonials();

  const testimonials = useMemo(
    () => (typeof limit === "number" ? items.slice(0, limit) : items),
    [items, limit],
  );

  if (loading) {
    return <LoadingSkeleton count={3} className="h-64" />;
  }

  if (error) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-6 text-center">
        <p className="font-black text-red-800">Testimoni belum bisa dimuat.</p>
        <p className="mt-2 text-sm leading-6 text-red-700">{error}</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-neutral-300 bg-white p-8 text-center">
        <MessageSquareQuote className="mx-auto text-brand-green" size={34} aria-hidden="true" />
        <p className="mt-3 font-black text-brand-ink">Testimoni belum tersedia.</p>
        <p className="mt-2 text-sm text-neutral-600">
          Tambahkan ulasan pelanggan dari dashboard admin.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {testimonials.map((testimonial) => (
        <article
          key={testimonial.id}
          className="rounded-md border border-neutral-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-3">
            {testimonial.photo_url ? (
              <img
                src={testimonial.photo_url}
                alt={testimonial.customer_name}
                className="h-12 w-12 rounded-md object-cover"
                width="48"
                height="48"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <span className="grid h-12 w-12 place-items-center rounded-md bg-brand-green text-lg font-black text-brand-yellow">
                {testimonial.customer_name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <div>
              <h3 className="font-black text-brand-ink">{testimonial.customer_name}</h3>
              <p className="text-sm font-semibold text-neutral-600">
                {testimonial.role ?? "Pelanggan"}
              </p>
            </div>
          </div>
          <div className="mt-4 flex gap-1 text-brand-yellow" aria-label={`${testimonial.rating} dari 5`}>
            {Array.from({ length: 5 }).map((_, index) => (
              <Star
                key={index}
                size={18}
                fill={index < testimonial.rating ? "currentColor" : "none"}
                aria-hidden="true"
              />
            ))}
          </div>
          <p className="mt-4 leading-7 text-neutral-700">"{testimonial.comment}"</p>
        </article>
      ))}
    </div>
  );
}
