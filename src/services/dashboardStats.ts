import type { DbCategory, DbProduct } from "../types/catalog";

export type DashboardStats = {
  totalProducts: number;
  totalCategories: number;
  availableProducts: number;
  outOfStockProducts: number;
  latestProducts: DbProduct[];
  productsPerCategory: Array<{
    category: string;
    total: number;
  }>;
};

export function buildDashboardStats(
  categories: DbCategory[],
  products: DbProduct[],
): DashboardStats {
  const latestProducts = [...products]
    .sort((firstProduct, secondProduct) =>
      secondProduct.created_at.localeCompare(firstProduct.created_at),
    )
    .slice(0, 5);

  const productsPerCategory = categories.map((category) => ({
    category: category.name,
    total: products.filter((product) => product.category_id === category.id).length,
  }));

  const uncategorizedCount = products.filter((product) => !product.category_id).length;

  if (uncategorizedCount > 0) {
    productsPerCategory.push({
      category: "Tanpa kategori",
      total: uncategorizedCount,
    });
  }

  return {
    totalProducts: products.length,
    totalCategories: categories.length,
    availableProducts: products.filter((product) => product.stock_status === "available").length,
    outOfStockProducts: products.filter((product) => product.stock_status === "out_of_stock").length,
    latestProducts,
    productsPerCategory,
  };
}
