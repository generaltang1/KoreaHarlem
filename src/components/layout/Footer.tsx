"use client";

import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useState } from "react";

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
import { createClient } from "@/lib/supabase/client";
import { TIP_MAX_ATTACHMENTS, TIP_MAX_IMAGE_BYTES, TIP_MAX_VIDEO_BYTES } from "@/lib/tips";

const shopLinks = [
  { label: "전체 상품", href: "/sale" },
  ...footerStoreLinks.filter((l) => l.href !== "/sale").map((l) => ({
    label: l.label.replace("Merch · ", "굿즈 · ").replace("CD & VINYL", "CD"),
    href: l.href,
  })),
];

function AccordionRow({
  label,
  open,
  onToggle,
  children,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-[rgba(244,241,234,0.12)]">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between py-3 text-left text-[13px] text-[#f4f1ea]"
        aria-expanded={open}
      >
        {label}
        <span className="text-[#a8a49b]" aria-hidden>
          {open ? "−" : "+"}
        </span>
      </button>
      {open ? <div className="pb-3 text-[12px] leading-relaxed text-[#a8a49b]">{children}</div> : null}
    </div>
  );
}

function TipInlineForm() {
  const [spot, setSpot] = useState("");
  const [story, setStory] = useState("");
  const [password, setPassword] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const onFiles = (list: FileList | null) => {
    if (!list) return;
    setError("");
    const next = [...files];
    for (const file of Array.from(list)) {
      if (next.length >= TIP_MAX_ATTACHMENTS) {
        setError(`파일은 최대 ${TIP_MAX_ATTACHMENTS}개까지입니다.`);
        break;
      }
      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");
      if (!isImage && !isVideo) {
        setError("이미지 또는 동영상만 첨부할 수 있습니다.");
        continue;
      }
      if (isImage && file.size > TIP_MAX_IMAGE_BYTES) {
        setError("이미지는 파일당 10MB 이하여야 합니다.");
        continue;
      }
      if (isVideo && file.size > TIP_MAX_VIDEO_BYTES) {
        setError("동영상은 파일당 1GB 이하여야 합니다.");
        continue;
      }
      next.push(file);
    }
    setFiles(next);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const title = spot.trim() || "제보";
    const body = story.trim();
    if (!body && files.length === 0) {
      setError("제보 내용 또는 파일을 입력해주세요.");
      return;
    }
    if (password.trim().length < 4) {
      setError("수정·삭제용 비밀번호를 4자 이상 입력해주세요.");
      return;
    }
    setSubmitting(true);
    let tipId: string | null = null;
    try {
      const contentHtml = `<p>${body
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\n/g, "<br/>")}</p>`;
      const initRes = await fetch("/api/tips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          contentHtml,
          instagramHandle: "",
          accessPassword: password.trim(),
          attachments: files.map((f) => ({
            name: f.name,
            mimeType: f.type,
            size: f.size,
          })),
        }),
      });
      const initJson = await initRes.json().catch(() => ({}));
      if (!initRes.ok) {
        setError(initJson.message || initJson.error || "제보 접수에 실패했습니다.");
        return;
      }
      tipId = (initJson.id as string | undefined) ?? null;
      const uploadSlots = (initJson.uploads ?? []) as {
        path: string;
        token: string;
        mimeType: string;
        fileName: string;
        kind: string;
      }[];

      if (tipId && uploadSlots.length > 0) {
        const { resizeImageFile } = await import("@/lib/resizeImageFile");
        const { mapPool } = await import("@/lib/uploadPool");
        const supabase = createClient();
        const pairs = uploadSlots
          .map((slot, i) => ({ slot, file: files[i] }))
          .filter((p) => p.file);
        await mapPool(pairs, 3, async ({ slot, file }) => {
          const prepared =
            file.type.startsWith("image/")
              ? await resizeImageFile(file, { maxEdge: 1600 })
              : file;
          const { error: upErr } = await supabase.storage
            .from("tips")
            .uploadToSignedUrl(slot.path, slot.token, prepared, {
              contentType: prepared.type || slot.mimeType || file.type,
            });
          if (upErr) throw new Error(`파일 업로드 실패: ${upErr.message}`);
        });
        const completeRes = await fetch(`/api/tips/${tipId}/complete`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uploads: uploadSlots.map((slot) => ({
              path: slot.path,
              fileName: slot.fileName,
              mimeType: slot.mimeType,
              kind: slot.kind,
            })),
          }),
        });
        if (!completeRes.ok) {
          const completeJson = await completeRes.json().catch(() => ({}));
          throw new Error(completeJson.message || "제보 완료 처리에 실패했습니다.");
        }
      }
      setDone(true);
      setSpot("");
      setStory("");
      setPassword("");
      setFiles([]);
    } catch (err: unknown) {
      if (tipId) {
        await fetch(`/api/tips/${tipId}/abort`, { method: "POST" }).catch(() => {});
      }
      setError(err instanceof Error ? err.message : "제보 접수 중 오류가 발생했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="flex h-full flex-col justify-center border border-[rgba(244,241,234,0.14)] bg-[rgba(21,21,21,0.6)] p-6">
        <p className="text-[13px] text-[#f4f1ea]">제보가 접수되었습니다. 감사합니다.</p>
        <button
          type="button"
          onClick={() => setDone(false)}
          className="mt-4 self-start text-[12px] text-[#a8a49b] underline hover:text-[#f4f1ea]"
        >
          다시 제보하기
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="flex h-full flex-col border border-[rgba(244,241,234,0.14)] bg-[rgba(21,21,21,0.55)] p-5 sm:p-6"
    >
      <span className="w-fit border border-[rgba(244,241,234,0.2)] px-2 py-0.5 text-[10px] text-[#a8a49b]">
        제보하기
      </span>
      <h3 className="mt-2 text-[22px] font-bold text-[#f4f1ea]">제보하기</h3>
      <p className="mt-2 text-[12px] leading-relaxed text-[#a8a49b]">
        보내주신 제보는 코리아할렘에서 직접 면밀히 검토한 후 공식 아카이브 및 매거진에
        업로드됩니다.
      </p>

      <label className="mt-5 block text-[11px] uppercase tracking-[0.08em] text-[#6e6b65]">
        위치 / SPOT
        <input
          value={spot}
          onChange={(e) => setSpot(e.target.value)}
          placeholder="예 : 서울 마포구 / 홍대 / 메세나폴리스 앞 등등 ..."
          className="mt-1.5 w-full border border-[rgba(244,241,234,0.14)] bg-transparent px-3 py-2.5 text-[13px] text-[#f4f1ea] outline-none placeholder:text-[#6e6b65] focus:border-[rgba(244,241,234,0.35)]"
        />
      </label>

      <label className="mt-3 block text-[11px] uppercase tracking-[0.08em] text-[#6e6b65]">
        상황 / STORY
        <textarea
          value={story}
          onChange={(e) => setStory(e.target.value)}
          placeholder="제보 내용을 입력 ..."
          rows={3}
          className="mt-1.5 w-full resize-y border border-[rgba(244,241,234,0.14)] bg-transparent px-3 py-2.5 text-[13px] text-[#f4f1ea] outline-none placeholder:text-[#6e6b65] focus:border-[rgba(244,241,234,0.35)]"
        />
      </label>

      <label className="mt-3 block text-[11px] uppercase tracking-[0.08em] text-[#6e6b65]">
        비밀번호 (수정·삭제용)
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="4자 이상"
          className="mt-1.5 w-full border border-[rgba(244,241,234,0.14)] bg-transparent px-3 py-2.5 text-[13px] text-[#f4f1ea] outline-none placeholder:text-[#6e6b65] focus:border-[rgba(244,241,234,0.35)]"
        />
      </label>

      <div className="mt-3">
        <div className="mb-1 flex justify-end text-[10px] text-[#6e6b65]">MAX 첨부</div>
        <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-[rgba(244,241,234,0.2)] px-3 py-4 text-center text-[12px] text-[#a8a49b] transition hover:border-[rgba(244,241,234,0.4)]">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime"
            multiple
            className="hidden"
            onChange={(e) => onFiles(e.target.files)}
          />
          파일을 드래그하여 업로드하거나 클릭하세요
          <span className="mt-1 text-[11px] text-[#6e6b65]">
            (JPG, PNG, MP4, MOV){files.length > 0 ? ` · ${files.length}개 선택` : ""}
          </span>
        </label>
      </div>

      {error ? <p className="mt-2 text-[12px] text-red-400">{error}</p> : null}

      <button
        type="submit"
        disabled={submitting}
        className="mt-4 inline-flex w-fit items-center gap-2 bg-[#f4f1ea] px-5 py-2.5 text-[13px] font-bold text-[#0a0a0a] transition hover:bg-[#fbc201] disabled:opacity-60"
      >
        {submitting ? "접수 중…" : "제보 제출하기"}
        <span aria-hidden>□</span>
      </button>
    </form>
  );
}

export function Footer() {
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [bizOpen, setBizOpen] = useState(false);
  const [openKey, setOpenKey] = useState<string | null>(null);

  const toggle = (key: string) => setOpenKey((k) => (k === key ? null : key));

  return (
    <>
      <footer className="border-t border-[rgba(244,241,234,0.1)] bg-[#0a0a0c] text-[#f4f1ea]">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8 sm:py-16">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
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

              <div className="mt-10">
                <AccordionRow
                  label="이용안내"
                  open={openKey === "guide"}
                  onToggle={() => toggle("guide")}
                >
                  <button
                    type="button"
                    onClick={() => setGuideOpen(true)}
                    className="underline hover:text-[#f4f1ea]"
                  >
                    이용안내 보기
                  </button>
                </AccordionRow>
                <AccordionRow
                  label="사업자 정보"
                  open={openKey === "biz" || bizOpen}
                  onToggle={() => {
                    setBizOpen((v) => !v);
                    toggle("biz");
                  }}
                >
                  <p>대표자 : 장재혁</p>
                  <p>사업자등록번호 : 569-09-02645</p>
                  <p>통신판매업신고번호 : 2024-서울마포-2977</p>
                  <p>주소 : 서울 마포구 동교로 183-6, 104호 (동교동)</p>
                  <p>
                    전화 :{" "}
                    <a href="tel:010-5828-5171" className="hover:text-[#f4f1ea]">
                      010-5828-5171
                    </a>
                  </p>
                  <p>이메일 : koreaharlem@gmail.com</p>
                </AccordionRow>
                <AccordionRow
                  label="이용약관"
                  open={openKey === "terms"}
                  onToggle={() => toggle("terms")}
                >
                  <button
                    type="button"
                    onClick={() => setTermsOpen(true)}
                    className="underline hover:text-[#f4f1ea]"
                  >
                    이용약관 보기
                  </button>
                </AccordionRow>
                <AccordionRow
                  label="개인정보처리방침"
                  open={openKey === "privacy"}
                  onToggle={() => toggle("privacy")}
                >
                  <button
                    type="button"
                    onClick={() => setPrivacyOpen(true)}
                    className="underline hover:text-[#f4f1ea]"
                  >
                    개인정보처리방침 보기
                  </button>
                </AccordionRow>
              </div>
            </div>

            <TipInlineForm />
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
