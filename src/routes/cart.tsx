import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { Trash2, Minus, Plus } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/cart")({ component: CartPage });

function CartPage() {
  const { t, lang } = useI18n();
  const { items, setQty, remove, subtotal, clear } = useCart();

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <h1 className="font-display text-4xl font-bold mb-8">{t("cart")}</h1>
      {items.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground mb-6">{t("cart_empty")}</p>
          <Button asChild><Link to="/">{t("continue_shopping")}</Link></Button>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {items.map((i) => {
              const name = lang === "ar" ? i.name_ar : i.name_en;
              return (
                <div key={i.id} className="flex items-center gap-4 p-4 rounded-2xl border border-border bg-card">
                  <div className="h-20 w-20 rounded-lg bg-[var(--surface)] overflow-hidden flex-shrink-0">
                    {i.image_url && <img src={i.image_url} alt={name} className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{name}</p>
                    <p className="text-sm text-muted-foreground">{i.currency} {Number(i.price).toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setQty(i.id, i.qty - 1)}><Minus className="h-3 w-3" /></Button>
                    <span className="w-8 text-center text-sm">{i.qty}</span>
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setQty(i.id, i.qty + 1)}><Plus className="h-3 w-3" /></Button>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => remove(i.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              );
            })}
          </div>
          <div className="mt-8 p-6 rounded-2xl bg-card border border-border">
            <div className="flex items-baseline justify-between mb-6">
              <span className="text-muted-foreground">{t("subtotal")}</span>
              <span className="font-display text-2xl font-bold">{items[0]?.currency ?? "USD"} {subtotal.toFixed(2)}</span>
            </div>
            <Button size="lg" className="w-full" onClick={() => { toast.info(t("checkout_soon")); clear(); }}>
              {t("checkout")}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
