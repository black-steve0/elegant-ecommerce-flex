import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { ProductCard, type ProductRow } from "@/components/ProductCard";
import { ChevronLeft } from "lucide-react";

export const Route = createFileRoute("/category/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug} — Souq` },
      { name: "description", content: `Browse ${params.slug} products at Souq.` },
    ],
  }),
  component: CategoryPage,
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-7xl px-4 py-20 text-center text-muted-foreground">{String(error)}</div>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-7xl px-4 py-20 text-center text-muted-foreground">Category not found.</div>
  ),
});

interface Product extends ProductRow {
  section_en: string;
  section_ar: string;
}

function CategoryPage() {
  const { slug } = Route.useParams();
  const { lang, t } = useI18n();

  const cat = useQuery({
    queryKey: ["category", slug],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").eq("slug", slug).maybeSingle();
      if (error) throw error;
      if (!data) throw notFound();
      return data;
    },
  });

  const products = useQuery({
    enabled: !!cat.data?.id,
    queryKey: ["category-products", cat.data?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id,name_en,name_ar,price,currency,stock,image_url,section_en,section_ar")
        .eq("is_active", true)
        .eq("category_id", cat.data!.id)
        .order("section_en");
      if (error) throw error;
      return data as Product[];
    },
  });

  const grouped = (() => {
    const map = new Map<string, { label: string; items: Product[] }>();
    for (const p of products.data ?? []) {
      const key = lang === "ar" ? p.section_ar : p.section_en;
      if (!map.has(key)) map.set(key, { label: key, items: [] });
      map.get(key)!.items.push(p);
    }
    return Array.from(map.values());
  })();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <Link to="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
        <ChevronLeft className="h-4 w-4" /> {t("back")}
      </Link>
      <h1 className="font-display text-4xl sm:text-5xl font-bold">
        {cat.data ? (lang === "ar" ? cat.data.name_ar : cat.data.name_en) : ""}
      </h1>

      {products.isLoading ? (
        <p className="mt-10 text-muted-foreground">{t("loading")}</p>
      ) : grouped.length === 0 ? (
        <p className="mt-16 text-center text-muted-foreground">{t("no_products")}</p>
      ) : (
        <div className="mt-10 space-y-14">
          {grouped.map((g) => (
            <section key={g.label}>
              <div className="flex items-end justify-between mb-5">
                <h2 className="font-display text-2xl font-semibold">{g.label}</h2>
                <span className="text-xs text-muted-foreground">{g.items.length}</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {g.items.map((p) => <ProductCard key={p.id} p={p} />)}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
