import { useCallback, useEffect, useState } from "react";
import { getBrands } from "../services/brandService";
import type { DbBrand } from "../types/catalog";

export function useBrands() {
  const [items, setItems] = useState<DbBrand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    const response = await getBrands();

    if (response.error) {
      setError(response.error.message);
      setLoading(false);
      return;
    }

    setItems(response.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { items, loading, error, refresh };
}
