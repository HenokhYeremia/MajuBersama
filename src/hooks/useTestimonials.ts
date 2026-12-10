import { useCallback, useEffect, useState } from "react";
import { getTestimonials } from "../services/testimonialService";
import type { DbTestimonial } from "../types/catalog";

export function useTestimonials(includeHidden = false) {
  const [items, setItems] = useState<DbTestimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    const response = await getTestimonials(includeHidden);

    if (response.error) {
      setError(response.error.message);
      setLoading(false);
      return;
    }

    setItems(response.data ?? []);
    setLoading(false);
  }, [includeHidden]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { items, loading, error, refresh };
}
