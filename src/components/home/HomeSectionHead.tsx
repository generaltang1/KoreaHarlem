import Link from "next/link";

type Props = {
  kicker: string;
  title: string;
  description?: string;
  meta?: React.ReactNode;
  moreHref?: string;
  moreLabel?: string;
};

export function HomeSectionHead({
  kicker,
  title,
  description,
  meta,
  moreHref,
  moreLabel = "전체 보기 →",
}: Props) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:mb-12 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0 max-w-3xl">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#fbc201] md:text-[13px]">
          {kicker}
        </p>
        <h2 className="mt-2 text-[28px] font-black leading-none tracking-tight text-[#f4f1ea] sm:text-[40px] md:text-[48px]">
          <span className="mr-3 inline-block h-[0.72em] w-1.5 align-[-0.08em] bg-[#fbc201]" aria-hidden />
          {title}
        </h2>
        {description ? (
          <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-[#a8a49b] md:mt-4 md:text-[14px]">
            {description}
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
        {meta}
        {moreHref ? (
          <Link
            href={moreHref}
            className="text-[12px] font-medium text-[#f4f1ea] transition hover:text-[#fbc201]"
          >
            {moreLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
