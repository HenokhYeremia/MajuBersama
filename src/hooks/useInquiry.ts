import { useEffect, useMemo, useState } from "react";
import { whatsappNumber } from "../data/catalog";

export type InquiryItem = {
  id: string;
  name: string;
};

const storageKey = "tb-maju-bersama-inquiry-items";

export function useInquiry() {
  const [items, setItems] = useState<InquiryItem[]>(() => {
    if (typeof window === "undefined") {
      return [];
    }

    try {
      const savedItems = window.localStorage.getItem(storageKey);
      return savedItems ? (JSON.parse(savedItems) as InquiryItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(items));
  }, [items]);

  const message = useMemo(() => buildInquiryMessage(items), [items]);
  const whatsappUrl = useMemo(
    () => buildWhatsappUrl(message),
    [message],
  );

  function addItem(item: InquiryItem) {
    setItems((currentItems) => {
      if (currentItems.some((currentItem) => currentItem.id === item.id)) {
        return currentItems;
      }

      return [...currentItems, item];
    });
  }

  function removeItem(id: string) {
    setItems((currentItems) => currentItems.filter((item) => item.id !== id));
  }

  function clearItems() {
    setItems([]);
  }

  function hasItem(id: string) {
    return items.some((item) => item.id === id);
  }

  return {
    addItem,
    clearItems,
    hasItem,
    items,
    message,
    removeItem,
    whatsappUrl,
  };
}

export function buildInquiryMessage(items: InquiryItem[]) {
  const productLines = items
    .map((item, index) => `${index + 1}. ${item.name}`)
    .join("\n");

  return `Halo TB Maju Bersama,

Saya ingin menanyakan produk:
${productLines}

Mohon info stok dan harga.
Terima kasih.`;
}

export function buildWhatsappUrl(message: string) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}
