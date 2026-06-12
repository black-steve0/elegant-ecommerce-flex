import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({ component: AdminPage });

interface Category { id: string; slug: string; name_en: string; name_ar: string; sort_order: number }
interface Product {
  id: string; name_en: string; name_ar: string; description_en: string; description_ar: string;
  price: number; currency: string; stock: number; image_url: string | null; is_active: boolean;
  category_id: string | null;
}

function AdminPage() {
  const { t } = useI18n();
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [user, loading, navigate]);

  if (loading) return <div className="p-8 text-muted-foreground">{t("loading")}</div>;
  if (!user) return null;
  if (!isAdmin) return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <h1 className="font-display text-3xl font-bold mb-3">{t("admin")}</h1>
      <p className="text-muted-foreground mb-2">{t("not_admin")}</p>
      <p className="text-xs text-muted-foreground/70 break-all">User ID: {user.id}</p>
      <Button asChild className="mt-6"><Link to="/">{t("continue_shopping")}</Link></Button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <h1 className="font-display text-4xl font-bold mb-8">{t("admin")}</h1>
      <Tabs defaultValue="products">
        <TabsList>
          <TabsTrigger value="products">{t("manage_products")}</TabsTrigger>
          <TabsTrigger value="categories">{t("manage_categories")}</TabsTrigger>
        </TabsList>
        <TabsContent value="products" className="mt-6"><ProductsTab /></TabsContent>
        <TabsContent value="categories" className="mt-6"><CategoriesTab /></TabsContent>
      </Tabs>
    </div>
  );
}

function CategoriesTab() {
  const { t, lang } = useI18n();
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Category | null>(null);
  const [open, setOpen] = useState(false);

  const { data: cats } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("sort_order");
      if (error) throw error;
      return data as Category[];
    },
  });

  async function save(form: Partial<Category>) {
    try {
      if (editing) {
        const { error } = await supabase.from("categories").update(form).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("categories").insert(form as never);
        if (error) throw error;
      }
      toast.success("Saved");
      setOpen(false); setEditing(null);
      qc.invalidateQueries({ queryKey: ["admin-categories"] });
      qc.invalidateQueries({ queryKey: ["categories"] });
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }

  async function del(id: string) {
    if (!confirm("Delete?")) return;
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin-categories"] });
    qc.invalidateQueries({ queryKey: ["categories"] });
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 me-1" />{t("add")}</Button></DialogTrigger>
          <CategoryDialog editing={editing} onSave={save} />
        </Dialog>
      </div>
      <div className="rounded-2xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[var(--surface)] text-start">
            <tr>
              <th className="text-start p-3">{lang === "ar" ? "العربية" : "English"}</th>
              <th className="text-start p-3">{t("slug")}</th>
              <th className="p-3 w-32" />
            </tr>
          </thead>
          <tbody>
            {cats?.map((c) => (
              <tr key={c.id} className="border-t border-border">
                <td className="p-3">{lang === "ar" ? c.name_ar : c.name_en}</td>
                <td className="p-3 text-muted-foreground">{c.slug}</td>
                <td className="p-3 text-end">
                  <Button variant="ghost" size="icon" onClick={() => { setEditing(c); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => del(c.id)}><Trash2 className="h-4 w-4" /></Button>
                </td>
              </tr>
            ))}
            {!cats?.length && <tr><td colSpan={3} className="p-8 text-center text-muted-foreground">—</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CategoryDialog({ editing, onSave }: { editing: Category | null; onSave: (f: Partial<Category>) => void }) {
  const { t } = useI18n();
  const [form, setForm] = useState<Partial<Category>>(editing ?? { slug: "", name_en: "", name_ar: "", sort_order: 0 });
  useEffect(() => { setForm(editing ?? { slug: "", name_en: "", name_ar: "", sort_order: 0 }); }, [editing]);
  return (
    <DialogContent>
      <DialogHeader><DialogTitle>{editing ? t("edit") : t("add")}</DialogTitle></DialogHeader>
      <div className="space-y-3">
        <div><Label>{t("slug")}</Label><Input value={form.slug ?? ""} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></div>
        <div><Label>{t("name_en")}</Label><Input value={form.name_en ?? ""} onChange={(e) => setForm({ ...form, name_en: e.target.value })} /></div>
        <div><Label>{t("name_ar")}</Label><Input dir="rtl" value={form.name_ar ?? ""} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} /></div>
      </div>
      <DialogFooter><Button onClick={() => onSave(form)}>{t("save")}</Button></DialogFooter>
    </DialogContent>
  );
}

function ProductsTab() {
  const { t, lang } = useI18n();
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Product | null>(null);
  const [open, setOpen] = useState(false);

  const { data: products } = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as Product[];
    },
  });

  const { data: cats } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("sort_order");
      if (error) throw error;
      return data as Category[];
    },
  });

  async function save(form: Partial<Product>) {
    try {
      const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
      if (editing) {
        const { error } = await supabase.from("products").update(payload).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("products").insert(payload as never);
        if (error) throw error;
      }
      toast.success("Saved");
      setOpen(false); setEditing(null);
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      qc.invalidateQueries({ queryKey: ["products"] });
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }

  async function del(id: string) {
    if (!confirm("Delete?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin-products"] });
    qc.invalidateQueries({ queryKey: ["products"] });
  }

  async function toggleActive(p: Product) {
    const { error } = await supabase.from("products").update({ is_active: !p.is_active }).eq("id", p.id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin-products"] });
    qc.invalidateQueries({ queryKey: ["products"] });
  }

  async function setStock(p: Product, stock: number) {
    const { error } = await supabase.from("products").update({ stock }).eq("id", p.id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin-products"] });
    qc.invalidateQueries({ queryKey: ["products"] });
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 me-1" />{t("add")}</Button></DialogTrigger>
          <ProductDialog editing={editing} cats={cats ?? []} onSave={save} />
        </Dialog>
      </div>
      <div className="grid gap-3">
        {products?.map((p) => {
          const name = lang === "ar" ? p.name_ar : p.name_en;
          return (
            <div key={p.id} className="flex items-center gap-4 p-3 rounded-xl border border-border bg-card">
              <div className="h-14 w-14 rounded-md bg-[var(--surface)] overflow-hidden flex-shrink-0">
                {p.image_url && <img src={p.image_url} alt={name} className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{name}</p>
                <p className="text-xs text-muted-foreground">{p.currency} {Number(p.price).toFixed(2)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs">{t("stock")}</Label>
                <Input type="number" className="w-20 h-8" defaultValue={p.stock} onBlur={(e) => { const v = Number(e.target.value); if (v !== p.stock) setStock(p, v); }} />
              </div>
              <Switch checked={p.is_active} onCheckedChange={() => toggleActive(p)} />
              <Button variant="ghost" size="icon" onClick={() => { setEditing(p); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => del(p.id)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          );
        })}
        {!products?.length && <p className="text-center text-muted-foreground py-12">—</p>}
      </div>
    </div>
  );
}

function ProductDialog({ editing, cats, onSave }: { editing: Product | null; cats: Category[]; onSave: (f: Partial<Product>) => void }) {
  const { t } = useI18n();
  const empty: Partial<Product> = { name_en: "", name_ar: "", description_en: "", description_ar: "", price: 0, currency: "USD", stock: 0, image_url: "", is_active: true, category_id: null };
  const [form, setForm] = useState<Partial<Product>>(editing ?? empty);
  useEffect(() => { setForm(editing ?? empty); /* eslint-disable-next-line */ }, [editing]);
  return (
    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
      <DialogHeader><DialogTitle>{editing ? t("edit") : t("add")}</DialogTitle></DialogHeader>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>{t("name_en")}</Label><Input value={form.name_en ?? ""} onChange={(e) => setForm({ ...form, name_en: e.target.value })} /></div>
        <div><Label>{t("name_ar")}</Label><Input dir="rtl" value={form.name_ar ?? ""} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} /></div>
        <div className="col-span-2"><Label>{t("description_en")}</Label><Textarea value={form.description_en ?? ""} onChange={(e) => setForm({ ...form, description_en: e.target.value })} /></div>
        <div className="col-span-2"><Label>{t("description_ar")}</Label><Textarea dir="rtl" value={form.description_ar ?? ""} onChange={(e) => setForm({ ...form, description_ar: e.target.value })} /></div>
        <div><Label>{t("price")}</Label><Input type="number" step="0.01" value={form.price ?? 0} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></div>
        <div><Label>Currency</Label><Input value={form.currency ?? "USD"} onChange={(e) => setForm({ ...form, currency: e.target.value })} /></div>
        <div><Label>{t("stock")}</Label><Input type="number" value={form.stock ?? 0} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} /></div>
        <div>
          <Label>{t("category")}</Label>
          <Select value={form.category_id ?? "none"} onValueChange={(v) => setForm({ ...form, category_id: v === "none" ? null : v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">—</SelectItem>
              {cats.map((c) => <SelectItem key={c.id} value={c.id}>{c.name_en}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="col-span-2"><Label>{t("image_url")}</Label><Input value={form.image_url ?? ""} onChange={(e) => setForm({ ...form, image_url: e.target.value })} /></div>
        <div className="col-span-2 flex items-center gap-2">
          <Switch checked={form.is_active ?? true} onCheckedChange={(v) => setForm({ ...form, is_active: v })} />
          <Label>{t("active")}</Label>
        </div>
      </div>
      <DialogFooter><Button onClick={() => onSave(form)}>{t("save")}</Button></DialogFooter>
    </DialogContent>
  );
}
