import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProductMerchSubcategory, ProductStoreCategory } from "@/lib/productCategories";
import type { ProductWithImages } from "@/lib/products";
import { fetchSizeStockMaps } from "@/lib/productSizeStock";
import { toIlikePattern } from "@/lib/search";
import type { SizeStockMap } from "@/lib/stock";

/** 목록·카드용 — description/lineup 등 무거운 컬럼 제외 */
export const SALE_LIST_SELECT =
  "id, title, title_en, price_krw, compare_at_price_krw, stock, sizes, category, subcategory, is_sale, is_published, show_stock, shipping_fee_krw, free_shipping_threshold_krw, overseas_shipping, event_starts_at, event_ends_at, venue, venue_address, venue_lat, venue_lng, minors_allowed, featured_on_home, ticket_packages, created_at, product_images(id, product_id, url, sort_order), product_size_stock(size, stock)";

export interface AdminProductRow {
  id: string;
  title: string;
  title_en?: string | null;
  price_krw: number;
  stock: number;
  category: string;
  subcategory: string | null;
  is_published: boolean;
  is_sale: boolean;
  show_stock?: boolean;
  created_at: string;
  product_images: { url: string; sort_order: number }[];
}

function stockMapsFromEmbedded(
  rows: { id: string; product_size_stock?: { size: string | null; stock: number }[] | null }[],
): Map<string, SizeStockMap> {
  const result = new Map<string, SizeStockMap>();
  for (const row of rows) {
    const map: SizeStockMap = {};
    for (const s of row.product_size_stock ?? []) {
      map[s.size ?? ""] = s.stock;
    }
    if (Object.keys(map).length > 0) result.set(row.id, map);
  }
  return result;
}

export async function searchProductsPaged(
  supabase: SupabaseClient,
  options: { q?: string; from: number; to: number },
): Promise<{ data: AdminProductRow[]; count: number }> {
  let query = supabase
    .from("products")
    .select(
      "id, title, title_en, price_krw, stock, category, subcategory, is_published, is_sale, show_stock, created_at, product_images(url, sort_order)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false });

  const q = options.q?.trim();
  if (q) {
    query = query.ilike("title", toIlikePattern(q));
  }

  let { data, count, error } = await query.range(options.from, options.to);

  if (error && /title_en/i.test(error.message)) {
    let fallback = supabase
      .from("products")
      .select(
        "id, title, price_krw, stock, category, subcategory, is_published, is_sale, show_stock, created_at, product_images(url, sort_order)",
        { count: "exact" },
      )
      .order("created_at", { ascending: false });
    if (q) {
      fallback = fallback.ilike("title", toIlikePattern(q));
    }
    const retry = await fallback.range(options.from, options.to);
    data = (retry.data ?? []).map((row) => ({ ...row, title_en: null }));
    count = retry.count;
    error = retry.error;
  }

  if (error) {
    console.error("searchProductsPaged:", error.message);
    return { data: [], count: 0 };
  }

  return {
    data: (data ?? []).map((row) => ({
      ...row,
      title_en: "title_en" in row ? (row as { title_en?: string | null }).title_en ?? null : null,
    })) as AdminProductRow[],
    count: count ?? 0,
  };
}

/**
 * Public In Store listing —
 * 진열함(is_published). 품절 상품도 목록에 표시(사이즈 재고 맵 첨부).
 */
export async function searchSaleProductsPaged(
  supabase: SupabaseClient,
  options: {
    q?: string;
    category?: ProductStoreCategory;
    subcategory?: ProductMerchSubcategory;
    from: number;
    to: number;
  },
): Promise<{ data: ProductWithImages[]; count: number; error: string | null }> {
  let query = supabase
    .from("products")
    .select(SALE_LIST_SELECT, { count: "exact" })
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .range(options.from, options.to);

  if (options.category) {
    query = query.eq("category", options.category);
  }
  if (options.subcategory) {
    query = query.eq("subcategory", options.subcategory);
  }

  const q = options.q?.trim();
  if (q) {
    const pattern = toIlikePattern(q);
    query = query.ilike("title", pattern);
  }

  let { data, error, count } = await query;

  // product_size_stock 임베드 실패 시 기존 컬럼만
  if (error && /product_size_stock/i.test(error.message)) {
    const fallback = await supabase
      .from("products")
      .select(
        "id, title, title_en, price_krw, compare_at_price_krw, stock, sizes, category, subcategory, is_sale, is_published, show_stock, shipping_fee_krw, free_shipping_threshold_krw, overseas_shipping, event_starts_at, event_ends_at, venue, venue_address, venue_lat, venue_lng, minors_allowed, featured_on_home, ticket_packages, created_at, product_images(id, product_id, url, sort_order)",
        { count: "exact" },
      )
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .range(options.from, options.to);
    data = fallback.data as typeof data;
    error = fallback.error;
    count = fallback.count;
  }

  if (error) {
    return { data: [], count: 0, error: error.message };
  }

  type Row = ProductWithImages & {
    product_size_stock?: { size: string | null; stock: number }[] | null;
  };
  const rows = (data ?? []) as Row[];
  const stockMaps = stockMapsFromEmbedded(rows);
  const missing = rows.filter((r) => !stockMaps.has(r.id)).map((r) => r.id);
  if (missing.length > 0) {
    const extra = await fetchSizeStockMaps(supabase, missing);
    for (const [id, map] of extra) stockMaps.set(id, map);
  }

  const page = rows.map(({ product_size_stock: _ps, ...product }) => ({
    ...product,
    sizeStocks: stockMaps.get(product.id) ?? {},
  })) as ProductWithImages[];

  return {
    data: page,
    count: count ?? page.length,
    error: null,
  };
}
