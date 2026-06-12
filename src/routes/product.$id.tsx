import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/product/$id")({
  component: ProductPage,
  errorComponent: ({ error }) => <div className="p-8">{error.message}</div>,
  notFoundComponent: () => <div className="p-8">Not found</div>,
});

function ProductPage() {
  const { id } = Route.useParams();
  const { t, lang } = useI18n();
  const { add } = useCart();
  const navigate = useNavigate();

  const { data: p, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) return <div className="p-8 text-muted-foreground">{t("loading")}</div>;
  if (!p) return <div className="p-8">Not found</div>;

  const name = lang === "ar" ? p.name_ar : p.name_en;
  const desc = lang === "ar" ? p.description_ar : p.description_en;
  const Arrow = lang === "ar" ? ArrowRight : ArrowLeft;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
      <Button variant="ghost" size="sm" asChild className="mb-6">
        <Link to="/"><Arrow className="h-4 w-4 me-1" />{t("back")}</Link>
      </Button>
      <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
        <div className="aspect-square rounded-3xl overflow-hidden bg-[var(--surface)]">
          {p.image_url ? (
            <img src={p.image_url} alt={name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center font-display text-9xl text-muted-foreground/30">
              {name.charAt(0)}
            </div>
          )}
        </div>
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold">{name}</h1>
          <p className="mt-4 font-display text-3xl">{p.currency} {Number(p.price).toFixed(2)}</p>
          <p className="mt-6 text-muted-foreground leading-relaxed whitespace-pre-wrap">{desc}</p>
          <div className="mt-8 flex items-center gap-3">
            <Button
              size="lg"
              disabled={p.stock <= 0}
              onClick={() => {
                add({ id: p.id, name_en: p.name_en, name_ar: p.name_ar, price: Number(p.price), currency: p.currency, image_url: p.image_url, stock: p.stock });
                toast.success(name);
                navigate({ to: "/cart" });
              }}
            >
              {p.stock > 0 ? t("add_to_cart") : t("out_of_stock")}
            </Button>
            {p.stock > 0 && p.stock <= 10 && (
              <span className="text-sm text-muted-foreground">{t("stock_left", { n: p.stock })}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
