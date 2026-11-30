import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProductDetail } from "@/lib/productDetail";
import { fetchSizeStockMap, fetchSizeStockMaps } from "@/lib/productSizeStock";
import { parseSizeGuide } from "@/lib/sizeGuide";
import type { ProductWithImages } from "@/lib/products";

export async function fetchProductDetail(
  supabase: SupabaseClient,
  id: string,
): Promise<ProductDetail | null> {
  const DETAIL_SELECT =
    "*, product_images(id, product_id, url, sort_order), product_size_stock(size, stock)";
  const ADDON_SELECT =
    "id, title, price_krw, stock, sizes, category, subcategory, is_sale, is_published, show_stock, product_images(id, product_id, url, sort_order), product_size_stock(size, stock)";

  const [{ data, error }, linksRes] = await Promise.all([
    supabase
      .from("products")
      .select(DETAIL_SELECT)
      .eq("id", id)
      .eq("is_published", true)
      .maybeSingle(),
    supabase
      .from("product_addons")
      .select("id, sort_order, addon_product_id")
      .eq("product_id", id)
      .order("sort_order"),
  ]);

  if (error || !data) return null;

  const embeddedStock = (
    data as { product_size_stock?: { size: string | null; stock: number }[] }
  ).product_size_stock;
  let sizeStocks = Object.fromEntries(
    (embeddedStock ?? []).map((s) => [s.size ?? "", s.stock]),
  );
  if (Object.keys(sizeStocks).length === 0) {
    sizeStocks = await fetchSizeStockMap(supabase, id);
  }

  const links = linksRes.data;
  let addons: ProductDetail["addons"] = [];
  if (links && links.length > 0) {
    const ids = links.map((l) => l.addon_product_id);
    const { data: addonProducts } = await supabase
      .from("products")
      .select(ADDON_SELECT)
      .in("id", ids)
      .eq("is_published", true)
      .eq("is_sale", true);

    type AddonRow = ProductWithImages & {
      product_size_stock?: { size: string | null; stock: number }[] | null;
    };
    const addonRows = (addonProducts ?? []) as AddonRow[];
    const missingIds = addonRows
      .filter((p) => !(p.product_size_stock && p.product_size_stock.length > 0))
      .map((p) => p.id);
    const addonStockMaps =
      missingIds.length > 0
        ? await fetchSizeStockMaps(supabase, missingIds)
        : new Map<string, Record<string, number>>();

    const byId = new Map(
      addonRows.map((p) => {
        const embedded = Object.fromEntries(
          (p.product_size_stock ?? []).map((s) => [s.size ?? "", s.stock]),
        );
        const { product_size_stock: _ps, ...rest } = p;
        return [
          p.id,
          {
            ...rest,
            sizeStocks:
              Object.keys(embedded).length > 0
                ? embedded
                : addonStockMaps.get(p.id) ?? {},
          } as ProductWithImages,
        ];
      }),
    );
    addons = links
      .map((link) => {
        const addon = byId.get(link.addon_product_id);
        if (!addon) return null;
        return {
          id: link.id,
          sort_order: link.sort_order,
          addon,
        };
      })
      .filter(Boolean) as ProductDetail["addons"];
  }

  const { product_size_stock: _mainPs, ...productRest } = data as ProductWithImages & {
    product_size_stock?: unknown;
  };

  return {
    ...(productRest as ProductWithImages),
    sizeStocks,
    shipping_fee_krw: data.shipping_fee_krw ?? 4000,
    free_shipping_threshold_krw: data.free_shipping_threshold_krw ?? null,
    overseas_shipping: data.overseas_shipping ?? false,
    size_guide: parseSizeGuide(data.size_guide),
    addons,
  };
}
