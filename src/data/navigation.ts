export interface NavItem {
  label: string;
  href?: string;
  children?: NavItem[];
  /** 브랜드 강조(ABOUT 등) — 노란색 */
  accent?: boolean;
}

/**
 * 공개 헤더 메뉴 (메인 개선안 핀 1)
 * STORE · MUSIC · MAGAZINE · HELP · ABOUT — 1depth는 모두 대표 URL로 이동, 하위는 hover 드롭다운.
 * THINK는 단독 메뉴가 아니라 MAGAZINE 하위. 장바구니·주문조회·MY MUSIC은 우측 MY 메뉴.
 */
export const navLinks: NavItem[] = [
  {
    label: "STORE",
    href: "/sale",
    children: [
      { label: "Shop All", href: "/sale" },
      {
        label: "Merch",
        children: [
          { label: "Tops", href: "/sale?category=merch&sub=tops" },
          { label: "Bottoms", href: "/sale?category=merch&sub=bottoms" },
          { label: "Accessory", href: "/sale?category=merch&sub=accessory" },
        ],
      },
      { label: "CD & VINYL", href: "/sale?category=cd" },
      { label: "Ticket", href: "/sale?category=ticket" },
    ],
  },
  {
    label: "MUSIC",
    href: "/music",
    children: [
      { label: "Music Home", href: "/music" },
      { label: "Artists", href: "/artists" },
    ],
  },
  {
    label: "MAGAZINE",
    href: "/magazine",
    children: [
      { label: "Culture", href: "/magazine/culture" },
      { label: "News", href: "/magazine/news" },
      { label: "THINK", href: "/think" },
    ],
  },
  {
    label: "HELP",
    href: "/contact",
    children: [
      { label: "고객센터", href: "/contact" },
      { label: "이용안내", href: "/guide" },
    ],
  },
  { label: "ABOUT", href: "/about", accent: true },
];

/** 우측 MY 드롭다운 항목 (장바구니는 헤더에서 수량 배지와 함께 렌더) */
export const myMenuLinks = [
  { label: "주문조회", href: "/order-inquiry" },
  { label: "MY MUSIC", href: "/mypage/music" },
] as const;

/** Footer In Store 링크 */
export const footerStoreLinks = [
  { label: "Shop All", href: "/sale" },
  { label: "Merch · Tops", href: "/sale?category=merch&sub=tops" },
  { label: "Merch · Bottoms", href: "/sale?category=merch&sub=bottoms" },
  { label: "Merch · Accessory", href: "/sale?category=merch&sub=accessory" },
  { label: "CD & VINYL", href: "/sale?category=cd" },
  { label: "Ticket", href: "/sale?category=ticket" },
];

export const footerMusicLinks = [
  { label: "Music", href: "/music" },
  { label: "Artists", href: "/artists" },
];

export const footerMagazineLinks = [
  { label: "MAGAZINE", href: "/magazine" },
  { label: "Culture", href: "/magazine/culture" },
  { label: "News", href: "/magazine/news" },
  { label: "THINK", href: "/think" },
];
