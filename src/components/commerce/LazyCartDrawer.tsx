"use client";

import dynamic from "next/dynamic";

const CartDrawer = dynamic(
  () => import("@/components/commerce/CartDrawer").then((m) => m.CartDrawer),
  { ssr: false },
);

export function LazyCartDrawer() {
  return <CartDrawer />;
}
