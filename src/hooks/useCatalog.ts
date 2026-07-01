import { useCallback, useEffect, useState } from "react";
import {
  getCategories,
  getProducts,
  type CategoryResult,
  type ProductResult,
} from "../services/catalogService";

export function useCatalog() {
  const [categories, setCategories] = useState<CategoryResult>([]);
  const [products, setProducts] = useState<ProductResult>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    const [categoryResponse, productResponse] = await Promise.all([
      getCategories(),
      getProducts(),
    ]);

    if (categoryResponse.error || productResponse.error) {
      setError(categoryResponse.error?.message ?? productResponse.error?.message ?? "Gagal memuat katalog.");
      setLoading(false);
      return;
    }

    setCategories(categoryResponse.data ?? []);
    setProducts(productResponse.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { categories, products, loading, error, refresh };
}
