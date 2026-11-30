import Image from "next/image";

type Props = {
  src?: string | null;
  size?: number;
  className?: string;
  alt?: string;
};

/** 카카오톡 기본 프로필 스타일 — 검정 원 + 흰 실루엣. 등록 사진은 원형 표시. */
export function UserAvatar({
  src,
  size = 32,
  className = "",
  alt = "프로필",
}: Props) {
  const url = src?.trim() || "";

  if (url) {
    return (
      <span
        className={`relative inline-block shrink-0 overflow-hidden rounded-full bg-[#1a1a1a] ${className}`}
        style={{ width: size, height: size }}
      >
        <Image
          src={url}
          alt={alt}
          fill
          className="object-cover"
          sizes={`${size}px`}
          unoptimized
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1a1a1a] ${className}`}
      style={{ width: size, height: size }}
      aria-hidden={!alt}
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
    >
      <svg
        viewBox="0 0 40 40"
        width={size * 0.72}
        height={size * 0.72}
        fill="none"
        aria-hidden
      >
        <circle cx="20" cy="14" r="7" fill="#f4f1ea" />
        <path
          d="M6 36c0-7.732 6.268-14 14-14s14 6.268 14 14"
          fill="#f4f1ea"
        />
      </svg>
    </span>
  );
}

export const AVATAR_UPDATED_EVENT = "kh:avatar-updated";

export function dispatchAvatarUpdated(url: string | null) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(AVATAR_UPDATED_EVENT, { detail: { url } }),
  );
}
