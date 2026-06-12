import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { ProductCard, type ProductRow } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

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

function Home() {
  const { t, lang } = useI18n();
  const [cat, setCat] = useState<string | null>(null);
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
    queryKey: ["products", cat, q],
    queryFn: async () => {
      let query = supabase.from("products").select("id,name_en,name_ar,price,currency,stock,image_url,category_id").eq("is_active", true);
      if (cat) query = query.eq("category_id", cat);
      if (q) query = query.or(`name_en.ilike.%${q}%,name_ar.ilike.%${q}%`);
      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) throw error;
      return data as (ProductRow & { category_id: string | null })[];
    },
  });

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
          <div className="mt-10 relative max-w-md">
            <Search className={`absolute top-1/2 -translate-y-1/2 ${lang === "ar" ? "right-3" : "left-3"} h-4 w-4 text-muted-foreground`} />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("search")}
              className={lang === "ar" ? "pr-10" : "pl-10"}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        <div className="flex flex-wrap gap-2 mb-8">
          <Button variant={cat === null ? "default" : "outline"} size="sm" onClick={() => setCat(null)}>{t("all")}</Button>
          {cats.data?.map((c) => (
            <Button key={c.id} variant={cat === c.id ? "default" : "outline"} size="sm" onClick={() => setCat(c.id)}>
              {lang === "ar" ? c.name_ar : c.name_en}
            </Button>
          ))}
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
