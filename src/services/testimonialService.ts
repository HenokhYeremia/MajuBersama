import { apiRequest } from "../lib/api";
import type { DbTestimonial, TestimonialFormValues } from "../types/catalog";

export async function getTestimonials() {
  return apiRequest<DbTestimonial[]>("testimonials");
}

export async function createTestimonial(values: TestimonialFormValues) {
  return apiRequest<DbTestimonial>("testimonials", { method: "POST", body: toTestimonialPayload(values) });
}

export async function updateTestimonial(id: string, values: TestimonialFormValues) {
  return apiRequest<DbTestimonial>("testimonials", { method: "PUT", body: { id, values: toTestimonialPayload(values) } });
}

export async function deleteTestimonial(id: string) {
  return apiRequest<null>("testimonials", { method: "DELETE", body: { id } });
}

function toTestimonialPayload(values: TestimonialFormValues) {
  return {
    customer_name: values.customer_name.trim(),
    role: values.role.trim() || null,
    comment: values.comment.trim(),
    rating: Math.min(5, Math.max(1, Number(values.rating) || 5)),
    photo_url: values.photo_url.trim() || null,
  };
}
