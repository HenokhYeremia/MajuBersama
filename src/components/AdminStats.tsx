import { AlertTriangle, Boxes, Layers, PackageCheck } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatRupiah } from "../services/catalogService";
import type { DashboardStats } from "../services/dashboardStats";

type AdminStatsProps = {
  stats: DashboardStats;
  loading: boolean;
  error: string | null;
};

const statCards = [
  {
    key: "totalProducts",
    label: "Total Produk",
    icon: Boxes,
  },
  {
    key: "totalCategories",
    label: "Total Kategori",
    icon: Layers,
  },
  {
    key: "availableProducts",
    label: "Produk Tersedia",
    icon: PackageCheck,
  },
  {
    key: "outOfStockProducts",
    label: "Stok Habis",
    icon: AlertTriangle,
  },
] as const;

export function AdminStats({ stats, loading, error }: AdminStatsProps) {
  if (error) {
    return (
      <section id="admin-overview" className="scroll-mt-24 rounded-2xl border border-red-200 bg-red-50 p-5">
        <p className="font-black text-red-800">Statistik belum bisa dimuat.</p>
        <p className="mt-2 text-sm leading-6 text-red-700">{error}</p>
      </section>
    );
  }

  return (
    <section id="admin-overview" className="scroll-mt-24 space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.key} className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-bold text-neutral-600">{card.label}</p>
                <span className="grid h-10 w-10 place-items-center rounded-md bg-brand-mist text-brand-green">
                  <Icon size={20} aria-hidden="true" />
                </span>
              </div>
              {loading ? (
                <div className="mt-4 h-9 w-24 animate-pulse rounded bg-neutral-100" />
              ) : (
                <p className="mt-2 text-3xl font-black text-brand-green">
                  {stats[card.key]}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black text-brand-ink">Produk Terbaru</h2>
          {loading ? (
            <div className="mt-5 space-y-3">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-14 animate-pulse rounded-md bg-neutral-100" />
              ))}
            </div>
          ) : stats.latestProducts.length === 0 ? (
            <div className="mt-5 rounded-md border border-dashed border-neutral-300 p-6 text-center text-sm font-semibold text-neutral-600">
              Belum ada produk.
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {stats.latestProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-4 rounded-md border border-neutral-100 bg-brand-mist p-3"
                >
                  <div>
                    <p className="font-black text-brand-ink">{product.name}</p>
                    <p className="mt-1 text-xs font-bold text-neutral-600">
                      {product.categories?.name ?? "Tanpa kategori"} • {product.unit}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-brand-green">
                      {product.show_price ? formatRupiah(product.price) : "Harga disembunyikan"}
                    </p>
                    <p className="mt-1 text-xs font-bold text-neutral-600">
                      {product.stock_status === "available" ? "Tersedia" : "Stok habis"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black text-brand-ink">Produk per Kategori</h2>
          {loading ? (
            <div className="mt-5 h-72 animate-pulse rounded-md bg-neutral-100" />
          ) : stats.productsPerCategory.length === 0 ? (
            <div className="mt-5 grid h-72 place-items-center rounded-md border border-dashed border-neutral-300 text-center text-sm font-semibold text-neutral-600">
              Belum ada kategori atau produk untuk ditampilkan.
            </div>
          ) : (
            <div className="mt-5 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.productsPerCategory} margin={{ left: -18, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="category"
                    tick={{ fontSize: 12, fill: "#525252", fontWeight: 700 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: "#525252", fontWeight: 700 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#f7f8f2" }}
                    contentStyle={{
                      borderRadius: 6,
                      border: "1px solid #e5e5e5",
                      fontWeight: 700,
                    }}
                  />
                  <Bar dataKey="total" name="Produk" fill="#1e6b4f" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
