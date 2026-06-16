import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { ProductCard, type ProductRow } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Search, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Souq — Curated Shop" },
      { name: "description", content: "Browse a curated selection of small wonders. Bilingual shop in English and Arabic." },
    ],
  }),
  component: Home,
});

interface Cat { id: string; slug: string; name_en: string; name_ar: string }
interface ProductWithCat extends ProductRow { category_id: string | null }

function Home() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  const cats = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("sort_order");
      if (error) throw error;
      return data as Cat[];
    },
  });

  const products = useQuery({
    queryKey: ["products-recent"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id,name_en,name_ar,price,currency,stock,image_url,category_id")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(8);
      if (error) throw error;
      return data as ProductWithCat[];
    },
  });

  const catPreviews = useQuery({
    queryKey: ["category-previews"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("category_id,image_url")
        .eq("is_active", true)
        .not("image_url", "is", null);
      if (error) throw error;
      const m = new Map<string, string>();
      for (const r of data as { category_id: string | null; image_url: string | null }[]) {
        if (r.category_id && r.image_url && !m.has(r.category_id)) m.set(r.category_id, r.image_url);
      }
      return m;
    },
  });

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const v = q.trim();
    if (v) navigate({ to: "/search", search: { q: v } });
  };

  return (
    <div>
      <section className="gradient-hero">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{t("owner_note")}</p>
          <h1 className="mt-4 font-display text-5xl sm:text-7xl font-bold leading-[1.05] max-w-3xl">
            {t("tagline")}
          </h1>
          <div className="mt-8 flex flex-wrap gap-3 text-sm text-muted-foreground">
            <span>· {t("free_shipping")}</span>
            <span>· {t("secure")}</span>
          </div>
          <form onSubmit={submitSearch} className="mt-10 relative max-w-md">
            <Search className={`absolute top-1/2 -translate-y-1/2 ${lang === "ar" ? "right-3" : "left-3"} h-4 w-4 text-muted-foreground`} />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("search")}
              className={`h-11 ${lang === "ar" ? "pr-10" : "pl-10"}`}
            />
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="flex items-end justify-between mb-6">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold">{t("categories")}</h2>
        </div>
        {cats.isLoading ? (
          <p className="text-muted-foreground">{t("loading")}</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {cats.data?.map((c) => {
              const img = catPreviews.data?.get(c.id);
              return (
                <Link
                  key={c.id}
                  to="/category/$slug"
                  params={{ slug: c.slug }}
                  className="group relative aspect-[4/5] rounded-2xl overflow-hidden bg-[var(--surface)] border border-border hover:border-[var(--brand)] transition-all hover:-translate-y-0.5 hover:shadow-xl"
                >
                  {img ? (
                    <img src={img} alt="" className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:opacity-90 group-hover:scale-105 transition-all duration-500" loading="lazy" />
                  ) : null}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between text-white">
                    <span className="font-display text-lg font-semibold leading-tight">
                      {lang === "ar" ? c.name_ar : c.name_en}
                    </span>
                    <ArrowRight className={`h-4 w-4 opacity-0 group-hover:opacity-100 transition ${lang === "ar" ? "rotate-180" : ""}`} />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-16">
        <div className="flex items-end justify-between mb-6">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold">{lang === "ar" ? "وصل حديثًا" : "New Arrivals"}</h2>
        </div>
        {products.isLoading ? (
          <p className="text-muted-foreground">{t("loading")}</p>
        ) : products.data && products.data.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.data.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        ) : (
          <p className="text-muted-foreground py-16 text-center">{t("no_products")}</p>
        )}
      </section>
    </div>
  );
}
