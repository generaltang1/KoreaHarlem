import Image from "next/image";
import Link from "next/link";
import type { ProductWithImages } from "@/lib/products";
import { getProductImages } from "@/lib/products";
import { TicketEventInfo } from "@/components/commerce/TicketEventInfo";
import { HomeSectionHead } from "@/components/home/HomeSectionHead";
import { TicketTimetable } from "@/components/home/TicketTimetable";

type Props = {
  ticket: ProductWithImages | null;
};

/** A-01 02 PARTY — 시안「News & Weather」프레임명은 분위기 레이어. 날씨 API 없음. featured 티켓 쇼케이스. */
export function HomeParty({ ticket }: Props) {
  if (!ticket) {
    return (
      <section
        id="party-section"
        className="border-b border-[rgba(244,241,234,0.08)] px-4 py-14 sm:px-8 sm:py-[96px]"
      >
        <div className="mx-auto max-w-[1280px]">
          <HomeSectionHead
            kicker="02 PARTY + / 파티 정보"
            title="PARTY"
            description="다가오는 파티와 티켓. 예매 가능한 행사가 준비되면 이곳에 노출됩니다."
            moreHref="/sale?category=ticket"
            moreLabel="티켓 전체 →"
          />
          <p className="text-sm text-[#6e6b65]">현재 예매 가능한 티켓이 없습니다.</p>
        </div>
      </section>
    );
  }

  const images = getProductImages(ticket);
  const cover = images[0];
  const packages = ticket.ticket_packages;
  const onlinePrice =
    Array.isArray(packages) && packages[0]?.price_krw != null
      ? packages[0].price_krw
      : ticket.price_krw;

  return (
    <section
      id="party-section"
      className="border-b border-[rgba(244,241,234,0.08)] px-4 py-14 sm:px-8 sm:py-[96px]"
    >
      <div className="mx-auto max-w-[1280px]">
        <HomeSectionHead
          kicker="02 PARTY + / 파티 정보"
          title="PARTY"
          description="라이브 · 에프터파티 · 클럽 나이트. 코리아할렘이 고른 현장."
          moreHref="/sale?category=ticket"
          moreLabel="티켓 전체 →"
        />

        <div className="relative overflow-hidden rounded-[4px] border border-[rgba(244,241,234,0.14)] bg-[rgba(21,21,21,0.55)] shadow-[0_0_120px_rgba(120,140,255,0.14)] backdrop-blur-md">
          <div
            className="pointer-events-none absolute inset-0 opacity-70"
            aria-hidden
            style={{
              background:
                "radial-gradient(ellipse at 70% 20%, rgba(180,120,255,0.18), transparent 50%), radial-gradient(ellipse at 20% 80%, rgba(80,160,255,0.12), transparent 45%)",
            }}
          />
          <div className="relative grid lg:grid-cols-[0.9fr_1.2fr]">
            <div className="relative flex min-h-[360px] items-center justify-center bg-[#0a0a0c]/60 p-6 lg:min-h-[560px]">
              {cover ? (
                <div className="relative h-[min(480px,70vw)] w-full max-w-[390px]">
                  <Image
                    src={cover}
                    alt={ticket.title}
                    fill
                    sizes="(max-width: 1024px) 70vw, 390px"
                    className="object-contain"
                    priority
                  />
                </div>
              ) : (
                <div className="text-[#6e6b65]">No Image</div>
              )}
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div className="space-y-5">
                <div>
                  <h3 className="text-[28px] font-black uppercase leading-none tracking-tight text-[#f4f1ea] sm:text-[36px]">
                    {ticket.title}
                  </h3>
                  {ticket.description ? (
                    <p className="mt-3 line-clamp-3 text-[13px] leading-relaxed text-[#a8a49b]">
                      {ticket.description}
                    </p>
                  ) : null}
                </div>
                <TicketEventInfo
                  eventStartsAt={ticket.event_starts_at}
                  eventEndsAt={ticket.event_ends_at}
                  venue={ticket.venue}
                  venueLat={ticket.venue_lat}
                  venueLng={ticket.venue_lng}
                  venueAddress={ticket.venue_address}
                  minorsAllowed={ticket.minors_allowed}
                  showMap={false}
                />
                <TicketTimetable lineup={ticket.lineup} eventStartsAt={ticket.event_starts_at} />
              </div>

              <div className="mt-8 flex flex-col gap-4 border-t border-[rgba(244,241,234,0.1)] pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[#6e6b65]">
                    TICKETS // 티켓 안내
                  </p>
                  <p className="mt-1 font-mono text-lg font-bold text-[#f4f1ea]">
                    {onlinePrice.toLocaleString("ko-KR")}{" "}
                    <span className="text-xs font-normal text-[#6e6b65]">KRW</span>
                  </p>
                </div>
                <Link
                  href={`/sale/${ticket.id}`}
                  className="inline-flex items-center justify-center gap-2 bg-[#f4f1ea] px-8 py-3.5 text-sm font-bold text-[#0a0a0a] transition hover:bg-[#fbc201]"
                >
                  예매하기 (Get Tickets)
                  <span aria-hidden>→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
