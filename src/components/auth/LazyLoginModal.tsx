"use client";

import dynamic from "next/dynamic";

const LoginModal = dynamic(
  () => import("@/components/auth/LoginModal").then((m) => m.LoginModal),
  { ssr: false },
);

export function LazyLoginModal() {
  return <LoginModal />;
}
