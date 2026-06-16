ALTER TABLE public.products ADD COLUMN IF NOT EXISTS section_en text NOT NULL DEFAULT 'Featured';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS section_ar text NOT NULL DEFAULT 'مميّز';
CREATE INDEX IF NOT EXISTS products_category_section_idx ON public.products(category_id, section_en);