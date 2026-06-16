import { Link } from "@tanstack/react-router";
import { ShoppingBag, User as UserIcon, Globe, ShieldCheck, Search } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export function Header() {
  const { t, lang, setLang } = useI18n();
  const { count } = useCart();
  const { user, isAdmin } = useAuth();

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-background/75 border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="font-display text-2xl font-bold tracking-tight">
          {t("brand")}
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/search" search={{ q: "" }} aria-label={t("search")}>
              <Search className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setLang(lang === "en" ? "ar" : "en")}>
            <Globe className="h-4 w-4" />
            <span className="ms-1 text-xs font-medium hidden sm:inline">{lang === "en" ? "العربية" : "English"}</span>
          </Button>
          {isAdmin && (
            <Button variant="ghost" size="sm" asChild>
              <Link to="/admin"><ShieldCheck className="h-4 w-4" /><span className="ms-1 hidden sm:inline">{t("admin")}</span></Link>
            </Button>
          )}
          {user ? (
            <Button variant="ghost" size="sm" onClick={() => supabase.auth.signOut()}>
              <UserIcon className="h-4 w-4" /><span className="ms-1 hidden sm:inline">{t("sign_out")}</span>
            </Button>
          ) : (
            <Button variant="ghost" size="sm" asChild>
              <Link to="/auth"><UserIcon className="h-4 w-4" /><span className="ms-1 hidden sm:inline">{t("sign_in")}</span></Link>
            </Button>
          )}
          <Button variant="default" size="sm" asChild className="relative">
            <Link to="/cart">
              <ShoppingBag className="h-4 w-4" />
              <span className="ms-1">{t("cart")}</span>
              {count > 0 && (
                <span className="ms-1 inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-[var(--brand)] text-[var(--brand-foreground)] text-[10px] font-bold">
                  {count}
                </span>
              )}
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
