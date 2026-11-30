import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CommerceAtmosphere } from "@/components/mypage/CommerceAtmosphere";
import { ProductDetailClient } from "@/components/commerce/ProductDetailClient";
import { fetchProductDetail } from "@/lib/fetchProductDetail";
import { isCurrentUserAdmin } from "@/lib/auth/session";
import { fetchSizeStockMaps } from "@/lib/productSizeStock";
import type { ProductWithImages } from "@/lib/products";

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const [product, authRes] = await Promise.all([
    fetchProductDetail(supabase, id),
    supabase.auth.getUser(),
  ]);

  if (!product) notFound();

  const user = authRes.data.user;

  const [wishRes, isAdmin, relatedRaw] = await Promise.all([
    user
      ? supabase
          .from("wishlist_items")
          .select("id")
          .eq("user_id", user.id)
          .eq("product_id", id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    user ? isCurrentUserAdmin(user) : Promise.resolve(false),
    supabase
      .from("products")
      .select(
        "id, title, price_krw, stock, sizes, is_sale, is_published, created_at, category, subcategory, show_stock, product_images(url, sort_order), product_size_stock(size, stock)",
      )
      .eq("is_published", true)
      .eq("category", product.category)
      .neq("id", id)
      .order("created_at", { ascending: false })
      .limit(3),
  ]);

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
          initialWishlisted={!!wishRes.data}
          isLoggedIn={!!user}
          isAdmin={isAdmin}
          relatedProducts={relatedProducts}
        />
      </div>
    </CommerceAtmosphere>
  );
}
