import { useCallback, useEffect, useState } from "react";
import { getGalleryItems, type GalleryResult } from "../services/galleryService";

export function useGallery() {
  const [items, setItems] = useState<GalleryResult>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    const response = await getGalleryItems();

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
