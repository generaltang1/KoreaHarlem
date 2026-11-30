"use client";

import Image, { type ImageProps } from "next/image";

type Props = Omit<ImageProps, "src"> & {
  src: string | null | undefined;
};

function isBlobOrData(src: string) {
  return src.startsWith("blob:") || src.startsWith("data:");
}

/**
 * 원격 URL → next/image 최적화.
 * blob/data(미리보기)는 브라우저 <img> 유지.
 */
export function SmartImage({ src, alt, className, fill, sizes, ...rest }: Props) {
  if (!src) return null;

  if (isBlobOrData(src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- blob/data 미리보기는 next/image 불가
      <img
        src={src}
        alt={typeof alt === "string" ? alt : ""}
        className={className}
        style={fill ? { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" } : undefined}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={typeof alt === "string" ? alt : ""}
      className={className}
      fill={fill}
      sizes={sizes ?? (fill ? "100vw" : undefined)}
      {...rest}
    />
  );
}
