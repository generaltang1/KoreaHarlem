"use client";

import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useState } from "react";
import { usePathname } from "next/navigation";

const PrivacyModal = dynamic(
  () => import("@/components/ui/PrivacyModal").then((m) => m.PrivacyModal),
  { ssr: false },
);
const TermsModal = dynamic(
  () => import("@/components/ui/TermsModal").then((m) => m.TermsModal),
  { ssr: false },
);
const UsageGuideModal = dynamic(
  () => import("@/components/ui/UsageGuideModal").then((m) => m.UsageGuideModal),
  { ssr: false },
);
import {
  footerMagazineLinks,
  footerMusicLinks,
  footerStoreLinks,
} from "@/data/navigation";
import { TipReportForm } from "@/components/tips/TipReportForm";

const shopLinks = [
  { label: "전체 상품", href: "/sale" },
  ...footerStoreLinks.filter((l) => l.href !== "/sale").map((l) => ({
    label: l.label.replace("Merch · ", "굿즈 · ").replace("CD & VINYL", "CD"),
    href: l.href,
  })),
];

export function Footer() {
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  return (
    <>
      <footer className="border-t border-[rgba(244,241,234,0.1)] bg-[#0a0a0c] text-[#f4f1ea]">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8 sm:py-16">
          <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#a8a49b]">
                KOREAHARLEM
              </p>
              <div className="mt-5 grid grid-cols-2 gap-6 sm:grid-cols-4">
                <div>
                  <p className="mb-3 text-[11px] uppercase tracking-[0.12em] text-[#6e6b65]">SHOP</p>
                  <ul className="space-y-2">
                    {shopLinks.map((l) => (
                      <li key={l.href + l.label}>
                        <Link href={l.href} className="text-[12px] text-[#a8a49b] hover:text-[#f4f1ea]">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="mb-3 text-[11px] uppercase tracking-[0.12em] text-[#6e6b65]">MUSIC</p>
                  <ul className="space-y-2">
                    {footerMusicLinks.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="text-[12px] text-[#a8a49b] hover:text-[#f4f1ea]">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="mb-3 text-[11px] uppercase tracking-[0.12em] text-[#6e6b65]">
                    MAGAZINE
                  </p>
                  <ul className="space-y-2">
                    {footerMagazineLinks.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="text-[12px] text-[#a8a49b] hover:text-[#f4f1ea]">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="mb-3 text-[11px] uppercase tracking-[0.12em] text-[#6e6b65]">
                    고객센터
                  </p>
                  <ul className="space-y-2">
                    <li>
                      <Link href="/contact" className="text-[12px] text-[#a8a49b] hover:text-[#f4f1ea]">
                        문의하기
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/contact#faq"
                        className="text-[12px] text-[#a8a49b] hover:text-[#f4f1ea]"
                      >
                        자주 묻는 질문
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/guide#shipping"
                        className="text-[12px] text-[#a8a49b] hover:text-[#f4f1ea]"
                      >
                        배송 안내
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
          </div>

          <div className="mt-14 flex flex-col items-center text-center">
            <Link href="/" className="inline-block">
              <Image
                src="/logo-wordmark.png"
                alt="koreaharlem"
                width={296}
                height={45}
                className="h-10 w-auto object-contain sm:h-12"
              />
            </Link>
            <div className="mt-4 border border-[#f4f1ea] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.06em] text-[#f4f1ea] sm:text-[11px]">
              RECORDING KOREAN CULTURE AND.. ITS PHENOMENA: OUR LIVES
            </div>

            <div className="mt-6 space-y-1 text-[10px] leading-relaxed text-[#6e6b65]">
              <p>
                <span className="font-medium text-[#a8a49b]">koreaharlem</span>
                &nbsp;|&nbsp;대표자 : 장재혁
                &nbsp;|&nbsp;사업자등록번호 : 569-09-02645
                &nbsp;|&nbsp;통신판매업신고번호 : 2024-서울마포-2977
              </p>
              <p>주소 : 서울 마포구 동교로 183-6, 104호 (동교동)</p>
              <p>
                전화 :{" "}
                <a href="tel:010-5828-5171" className="hover:text-[#f4f1ea]">
                  010-5828-5171
                </a>
                &nbsp;|&nbsp;이메일 : koreaharlem@gmail.com
              </p>
            </div>

            <div className="mt-5 flex gap-3 text-[12px] text-[#a8a49b]">
              <button type="button" onClick={() => setGuideOpen(true)} className="hover:text-[#f4f1ea]">
                이용안내
              </button>
              <span aria-hidden>/</span>
              <button type="button" onClick={() => setPrivacyOpen(true)} className="hover:text-[#f4f1ea]">
                개인정보처리방침
              </button>
              <span aria-hidden>/</span>
              <button type="button" onClick={() => setTermsOpen(true)} className="hover:text-[#f4f1ea]">
                이용약관
              </button>
            </div>

            <p className="mt-8 text-[11px] text-[#6e6b65]">
              © {new Date().getFullYear()} koreaharlem
              <sup className="ml-0.5 text-[9px]">®</sup>
              . All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {privacyOpen && <PrivacyModal onClose={() => setPrivacyOpen(false)} />}
      {termsOpen && <TermsModal onClose={() => setTermsOpen(false)} />}
      {guideOpen && <UsageGuideModal onClose={() => setGuideOpen(false)} />}
    </>
  );
}
