import { notFound } from "next/navigation";
import { CommerceAtmosphere } from "@/components/mypage/CommerceAtmosphere";
import { ProductDetailClient } from "@/components/commerce/ProductDetailClient";
import { fetchProductDetail } from "@/lib/fetchProductDetail";
import { fetchSizeStockMaps } from "@/lib/productSizeStock";
import { createPublicClient } from "@/lib/supabase/public";
import type { ProductWithImages } from "@/lib/products";

/** 공개 PDP — cookies()/Auth 금지 → ISR 가능 */
export const revalidate = 60;

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = await params;
  const supabase = createPublicClient();

  const product = await fetchProductDetail(supabase, id);
  if (!product) notFound();

  const relatedRaw = await supabase
    .from("products")
    .select(
      "id, title, price_krw, stock, sizes, is_sale, is_published, created_at, category, subcategory, show_stock, product_images(url, sort_order), product_size_stock(size, stock)",
    )
    .eq("is_published", true)
    .eq("category", product.category)
    .neq("id", id)
    .order("created_at", { ascending: false })
    .limit(3);

  type RelatedRow = ProductWithImages & {
    product_size_stock?: { size: string | null; stock: number }[] | null;
  };
  const relatedRows = (relatedRaw.data ?? []) as RelatedRow[];
  const missingIds = relatedRows
    .filter((p) => !(p.product_size_stock && p.product_size_stock.length > 0))
    .map((p) => p.id);
  const stockMaps =
    missingIds.length > 0
      ? await fetchSizeStockMaps(supabase, missingIds)
      : new Map<string, Record<string, number>>();
  const relatedProducts = relatedRows.map((p) => {
    const embedded = Object.fromEntries(
      (p.product_size_stock ?? []).map((s) => [s.size ?? "", s.stock]),
    );
    const { product_size_stock: _ps, ...rest } = p;
    return {
      ...rest,
      sizeStocks: Object.keys(embedded).length > 0 ? embedded : stockMaps.get(p.id) ?? {},
    };
  });

  return (
    <CommerceAtmosphere className="px-4 py-10 pb-24 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <ProductDetailClient
          product={product}
          relatedProducts={relatedProducts}
        />
      </div>
    </CommerceAtmosphere>
  );
}
