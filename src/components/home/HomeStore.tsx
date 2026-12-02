"use client";

import Image from "next/image";
import Link from "next/link";
import type { ProductWithImages } from "@/lib/products";
import { getProductImages, isPurchasable, isSoldOut } from "@/lib/products";
import { HomeSectionHead } from "@/components/home/HomeSectionHead";

type Props = {
  products: ProductWithImages[];
};

/** A-01 05 STORE 암시장 — 시안 카피 · 필터 전체 · 최신순 */
export function HomeStore({ products }: Props) {
  const items = products.slice(0, 8);

  return (
    <section
      id="store-section"
      className="border-b border-[rgba(244,241,234,0.08)] px-4 py-14 sm:px-8 sm:py-[96px]"
    >
      <div className="mx-auto max-w-[1280px]">
        <HomeSectionHead
          kicker="05 STORE / 암시장"
          title="코리아할렘 암시장"
          description="굿즈 · 음반 · 티켓 — 암시장에서 건진 물건들."
          moreHref="/sale"
          moreLabel="암시장 전체 보기 →"
        />

        {items.length === 0 ? (
          <p className="text-sm text-[#6e6b65]">진열 중인 상품이 없습니다.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 md:gap-5">
            {items.map((product) => {
              const images = getProductImages(product);
              const cover = images[0];
              return (
                <Link
                  key={product.id}
                  href={`/sale/${product.id}`}
                  className="group block"
                >
                  <div className="relative aspect-square overflow-hidden bg-[#151515]">
                    {cover ? (
                      <Image
                        src={cover}
                        alt=""
                        fill
                        className="object-cover transition duration-500 group-hover:scale-[1.03]"
                        sizes="25vw"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#6e6b65]">—</div>
                    )}
                  </div>
                  <p className="mt-2.5 line-clamp-2 text-[13px] font-medium text-[#f4f1ea] group-hover:text-[#fbc201]">
                    {product.title}
                  </p>
                  <p className="mt-1 font-mono text-[12px] text-[#a8a49b]">
                    {product.price_krw > 0
                      ? `${product.price_krw.toLocaleString("ko-KR")} KRW`
                      : isSoldOut(product) || !isPurchasable(product)
                        ? "판매 종료"
                        : "무료"}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
