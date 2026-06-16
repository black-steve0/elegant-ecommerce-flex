import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { ProductCard, type ProductRow } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Search as SearchIcon, ChevronLeft } from "lucide-react";
import { useState, useEffect } from "react";

const schema = z.object({ q: fallback(z.string(), "").default("") });

export const Route = createFileRoute("/search")({
  validateSearch: zodValidator(schema),
  head: () => ({
    meta: [
      { title: "Search — Souq" },
      { name: "description", content: "Search the Souq catalog." },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { t, lang } = useI18n();
  const [local, setLocal] = useState(q);

  useEffect(() => { setLocal(q); }, [q]);
  useEffect(() => {
    const id = setTimeout(() => {
      if (local !== q) navigate({ search: { q: local }, replace: true });
    }, 250);
    return () => clearTimeout(id);
  }, [local, q, navigate]);

  const results = useQuery({
    enabled: q.trim().length > 0,
    queryKey: ["search", q],
    queryFn: async () => {
      const term = `%${q.replace(/[%_]/g, "")}%`;
      const { data, error } = await supabase
        .from("products")
        .select("id,name_en,name_ar,price,currency,stock,image_url,description_en,description_ar")
        .eq("is_active", true)
        .or(`name_en.ilike.${term},name_ar.ilike.${term},description_en.ilike.${term},description_ar.ilike.${term}`)
        .limit(60);
      if (error) throw error;
      return data as ProductRow[];
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <Link to="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
        <ChevronLeft className="h-4 w-4" /> {t("back")}
      </Link>
      <div className="relative max-w-2xl">
        <SearchIcon className={`absolute top-1/2 -translate-y-1/2 ${lang === "ar" ? "right-3" : "left-3"} h-4 w-4 text-muted-foreground`} />
        <Input
          autoFocus
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          placeholder={t("search")}
          className={`h-12 text-base ${lang === "ar" ? "pr-10" : "pl-10"}`}
        />
      </div>

      <div className="mt-10">
        {q.trim().length === 0 ? (
          <p className="text-muted-foreground">{t("search")}…</p>
        ) : results.isLoading ? (
          <p className="text-muted-foreground">{t("loading")}</p>
        ) : (results.data?.length ?? 0) === 0 ? (
          <p className="text-muted-foreground py-16 text-center">{t("no_products")}</p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-6">{results.data!.length} · "{q}"</p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {results.data!.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
