import { useEffect, useMemo, useState } from "react";
import { useStoreProfile } from "./useStoreProfile";

export type InquiryItem = {
  id: string;
  name: string;
};

const storageKey = "tb-maju-bersama-inquiry-items";

export function useInquiry() {
  const profile = useStoreProfile();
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
    () => buildWhatsappUrl(message, profile.whatsapp_number, profile.store_name),
    [message, profile.whatsapp_number, profile.store_name],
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

export function buildInquiryMessage(items: InquiryItem[], storeName = "TB Maju Bersama") {
  const productLines = items
    .map((item, index) => `${index + 1}. ${item.name}`)
    .join("\n");

  return `Halo ${storeName},

Saya ingin menanyakan produk:
${productLines}

Mohon info stok dan harga.
Terima kasih.`;
}

export function buildWhatsappUrl(message: string, whatsappNumber = "6281364799131", storeName = "TB Maju Bersama") {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message.replace("TB Maju Bersama", storeName))}`;
}
