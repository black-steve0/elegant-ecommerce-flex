import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";

export interface ProductRow {
  id: string;
  name_en: string;
  name_ar: string;
  price: number;
  currency: string;
  stock: number;
  image_url: string | null;
}

export function ProductCard({ p }: { p: ProductRow }) {
  const { lang, t } = useI18n();
  const name = lang === "ar" ? p.name_ar : p.name_en;
  return (
    <Link
      to="/product/$id"
      params={{ id: p.id }}
      className="group block rounded-2xl overflow-hidden bg-card border border-border hover:border-[var(--brand)] transition-all hover:shadow-xl hover:-translate-y-0.5"
    >
      <div className="aspect-square bg-[var(--surface)] overflow-hidden">
        {p.image_url ? (
          <img src={p.image_url} alt={name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground font-display text-4xl opacity-30">
            {name.charAt(0)}
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-medium text-base line-clamp-1">{name}</h3>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="font-display text-lg font-semibold">
            {p.currency} {Number(p.price).toFixed(2)}
          </span>
          <span className={`text-xs ${p.stock > 0 ? "text-muted-foreground" : "text-destructive"}`}>
            {p.stock > 0 ? t("in_stock") : t("out_of_stock")}
          </span>
        </div>
      </div>
    </Link>
  );
}
