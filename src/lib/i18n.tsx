import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "ar";

const dict = {
  en: {
    "brand": "Souq",
    "tagline": "A curated shop of small things you'll love",
    "shop_now": "Shop now",
    "all": "All",
    "categories": "Categories",
    "products": "Products",
    "no_products": "No products yet.",
    "add_to_cart": "Add to cart",
    "out_of_stock": "Out of stock",
    "in_stock": "In stock",
    "stock_left": "{n} left",
    "cart": "Cart",
    "cart_empty": "Your cart is empty.",
    "checkout": "Checkout",
    "subtotal": "Subtotal",
    "quantity": "Quantity",
    "remove": "Remove",
    "continue_shopping": "Continue shopping",
    "sign_in": "Sign in",
    "sign_out": "Sign out",
    "sign_up": "Sign up",
    "email": "Email",
    "password": "Password",
    "or": "or",
    "continue_google": "Continue with Google",
    "admin": "Admin",
    "manage_products": "Manage products",
    "manage_categories": "Manage categories",
    "name_en": "Name (English)",
    "name_ar": "Name (Arabic)",
    "description_en": "Description (English)",
    "description_ar": "Description (Arabic)",
    "price": "Price",
    "stock": "Stock",
    "image_url": "Image URL",
    "category": "Category",
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "edit": "Edit",
    "add": "Add",
    "active": "Active",
    "inactive": "Inactive",
    "slug": "Slug",
    "search": "Search products",
    "back": "Back",
    "loading": "Loading…",
    "language": "Language",
    "owner_note": "Owner-curated. Shipped with care.",
    "free_shipping": "Free returns within 14 days",
    "secure": "Secure checkout",
    "not_admin": "You are not an admin. Ask the owner to grant access.",
    "checkout_soon": "Online payments coming soon — your order details have been saved locally.",
  },
  ar: {
    "brand": "سوق",
    "tagline": "متجر منسّق بعناية لأشياء صغيرة ستحبّها",
    "shop_now": "تسوّق الآن",
    "all": "الكل",
    "categories": "الفئات",
    "products": "المنتجات",
    "no_products": "لا توجد منتجات بعد.",
    "add_to_cart": "أضف إلى السلة",
    "out_of_stock": "نفد المخزون",
    "in_stock": "متوفر",
    "stock_left": "متبقي {n}",
    "cart": "السلة",
    "cart_empty": "سلتك فارغة.",
    "checkout": "إتمام الشراء",
    "subtotal": "المجموع",
    "quantity": "الكمية",
    "remove": "إزالة",
    "continue_shopping": "متابعة التسوّق",
    "sign_in": "تسجيل الدخول",
    "sign_out": "تسجيل الخروج",
    "sign_up": "إنشاء حساب",
    "email": "البريد الإلكتروني",
    "password": "كلمة المرور",
    "or": "أو",
    "continue_google": "المتابعة مع جوجل",
    "admin": "الإدارة",
    "manage_products": "إدارة المنتجات",
    "manage_categories": "إدارة الفئات",
    "name_en": "الاسم (إنجليزي)",
    "name_ar": "الاسم (عربي)",
    "description_en": "الوصف (إنجليزي)",
    "description_ar": "الوصف (عربي)",
    "price": "السعر",
    "stock": "المخزون",
    "image_url": "رابط الصورة",
    "category": "الفئة",
    "save": "حفظ",
    "cancel": "إلغاء",
    "delete": "حذف",
    "edit": "تعديل",
    "add": "إضافة",
    "active": "مفعّل",
    "inactive": "غير مفعّل",
    "slug": "المعرّف",
    "search": "ابحث عن منتجات",
    "back": "رجوع",
    "loading": "جارٍ التحميل…",
    "language": "اللغة",
    "owner_note": "مُختار من المالك. يُشحن بعناية.",
    "free_shipping": "إرجاع مجاني خلال ١٤ يوم",
    "secure": "دفع آمن",
    "not_admin": "لست مديراً. اطلب من المالك منحك الصلاحية.",
    "checkout_soon": "الدفع الإلكتروني قريباً — تم حفظ تفاصيل طلبك محلياً.",
  },
} as const;

type Key = keyof typeof dict.en;

interface Ctx {
  lang: Lang;
  dir: "ltr" | "rtl";
  setLang: (l: Lang) => void;
  t: (k: Key, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const stored = (typeof window !== "undefined" && (localStorage.getItem("lang") as Lang)) || null;
    if (stored === "en" || stored === "ar") setLangState(stored);
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    }
  }, [lang]);

  const value = useMemo<Ctx>(() => ({
    lang,
    dir: lang === "ar" ? "rtl" : "ltr",
    setLang: (l) => { setLangState(l); if (typeof window !== "undefined") localStorage.setItem("lang", l); },
    t: (k, vars) => {
      let s: string = (dict[lang] as Record<string, string>)[k] ?? (dict.en as Record<string, string>)[k] ?? k;
      if (vars) for (const [vk, vv] of Object.entries(vars)) s = s.replace(`{${vk}}`, String(vv));
      return s;
    },
  }), [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
