"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { TIP_MAX_ATTACHMENTS, TIP_MAX_IMAGE_BYTES, TIP_MAX_VIDEO_BYTES } from "@/lib/tips";

const INPUT_CLASS =
  "mt-1.5 w-full border border-[rgba(244,241,234,0.14)] bg-transparent px-3 py-2.5 text-[13px] text-[#f4f1ea] outline-none placeholder:text-[#6e6b65] focus:border-[rgba(244,241,234,0.35)]";
const LABEL_CLASS = "block text-[11px] uppercase tracking-[0.08em] text-[#6e6b65]";

type Props = {
  /** wide: 홈 06 제보하기 (2열 가로형) · compact: 푸터 세로형 */
  variant?: "wide" | "compact";
};

/** 제보하기 폼 (익명 · 별명 필수). 홈 하단 가로형 / 푸터 세로형 공용 */
export function TipReportForm({ variant = "compact" }: Props) {
  const wide = variant === "wide";
  const [nickname, setNickname] = useState("");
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
    const nick = nickname.trim();
    if (nick.length < 2 || nick.length > 12) {
      setError("별명은 2~12자로 입력해주세요.");
      return;
    }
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
          nickname: nick,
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
          const prepared = file.type.startsWith("image/")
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
      setNickname("");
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
      <div
        id="report-form"
        className="flex h-full scroll-mt-32 flex-col justify-center border border-[rgba(244,241,234,0.14)] bg-[rgba(21,21,21,0.6)] p-6"
      >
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

  const fileHint = (
    <span className="mt-1 text-[11px] text-[#6e6b65]">
      (JPG, PNG, MP4, MOV){files.length > 0 ? ` · ${files.length}개 선택` : ""}
    </span>
  );

  return (
    <form
      id="report-form"
      onSubmit={submit}
      className={`flex scroll-mt-32 flex-col border border-[rgba(244,241,234,0.14)] bg-[rgba(21,21,21,0.55)] p-5 sm:p-6 ${
        wide ? "" : "h-full"
      }`}
    >
      {wide ? null : (
        <>
          <span className="w-fit border border-[rgba(244,241,234,0.2)] px-2 py-0.5 text-[10px] text-[#a8a49b]">
            제보하기
          </span>
          <h3 className="mt-2 text-[22px] font-bold text-[#f4f1ea]">제보하기</h3>
          <p className="mt-2 text-[12px] leading-relaxed text-[#a8a49b]">
            보내주신 제보는 코리아할렘에서 직접 면밀히 검토한 후 공식 아카이브 및 매거진에
            업로드됩니다.
          </p>
        </>
      )}

      <div className={wide ? "grid gap-x-5 gap-y-4 md:grid-cols-2" : "mt-5 flex flex-col gap-3"}>
        <label className={LABEL_CLASS}>
          별명 / NICKNAME <span className="text-[#ff4d5e]">*</span>
          <input
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={12}
            placeholder="게시 시 표시될 별명 (2~12자)"
            className={INPUT_CLASS}
          />
        </label>

        <label className={LABEL_CLASS}>
          위치 / SPOT
          <input
            value={spot}
            onChange={(e) => setSpot(e.target.value)}
            placeholder="예 : 서울 마포구 / 홍대 / 메세나폴리스 앞 등등 ..."
            className={INPUT_CLASS}
          />
        </label>

        <label className={`${LABEL_CLASS} ${wide ? "md:col-span-2" : ""}`}>
          상황 / STORY
          <textarea
            value={story}
            onChange={(e) => setStory(e.target.value)}
            placeholder="제보 내용을 입력 ..."
            rows={wide ? 5 : 3}
            className={`${INPUT_CLASS} resize-y`}
          />
        </label>

        <label className={LABEL_CLASS}>
          비밀번호 (수정·삭제용) <span className="text-[#ff4d5e]">*</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="4자 이상"
            className={INPUT_CLASS}
          />
        </label>

        <div>
          <div className={`${LABEL_CLASS} normal-case tracking-normal`}>
            첨부 (최대 {TIP_MAX_ATTACHMENTS}개 · 이미지 10MB · 영상 1GB)
          </div>
          <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center border border-dashed border-[rgba(244,241,234,0.2)] px-3 py-4 text-center text-[12px] text-[#a8a49b] transition hover:border-[rgba(244,241,234,0.4)]">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime"
              multiple
              className="hidden"
              onChange={(e) => onFiles(e.target.files)}
            />
            파일을 드래그하여 업로드하거나 클릭하세요
            {fileHint}
          </label>
        </div>
      </div>

      {error ? <p className="mt-3 text-[12px] text-red-400">{error}</p> : null}

      <button
        type="submit"
        disabled={submitting}
        className={`mt-5 inline-flex items-center justify-center gap-2 bg-[#f4f1ea] px-5 py-3 text-[13px] font-bold text-[#0a0a0a] transition hover:bg-[#fbc201] disabled:opacity-60 ${
          wide ? "w-full" : "w-fit"
        }`}
      >
        {submitting ? "접수 중…" : "제보 제출하기 →"}
      </button>
    </form>
  );
}
