# TODO LIST — KoreaHarlem

다른 PC에서 이어 작업할 때 **이 파일을 먼저** 읽으세요.  
시안·완료 로그의 상세는 **`디자인작업완료.md` 맨 위 핸드오프**가 우선입니다.  
시안 맵: **`전체시안분석.md`** · 성능: **`속도개선.md`** · 라우트: **`URL경로목록.md`**

프로덕션: https://korea-harlem.vercel.app  
스택: Next.js 15 + Supabase + Vercel + Toss Payments

---

## 지금 (2026-11-30)

| 축 | 상태 |
|----|------|
| **B SHOP · C Magazine · D THINK · E Music · F/G/H · I(바)** | **시안 입힘·배포됨** |
| **A 홈** | **개선 사항 = [`docs/koreaharlem_main.html`](./docs/koreaharlem_main.html) 핀 1~8** · 정리 [`전체시안분석.md` §11](./전체시안분석.md) · **핀 1~8 로컬 구현 완료(미배포)** · 별명 SQL 실행함 |
| **속도·쿼리** | **1~2차 배포** · **3차 잔여 → [`속도개선.md` §10](./속도개선.md)** (iad1 리전 · THINK cache · comments 재fetch · edit prefetch) |
| **I-06 풀스크린** | = M **App 04** ([`전체시안분석.md` §4.9](./전체시안분석.md) `328:630`) |
| **M 모바일 Black** | **범위 문서화** · White 제외 · [`328:401`](https://www.figma.com/design/QSVejPoCc8pcWHPKF9gwCc/Website?node-id=328-401) |
| **E 잔여** | Supported by **결제 자동등록·슬라이드·SQL 실행함** · 장르칩 · LP/CD **실물 SKU** |

### 다음 할 일 (우선순)

1. **커밋·배포** — 검수 32건·홈 핀 1~8·속도 3차 모두 로컬 완료, 실사이트 미반영
2. **속도 3차 검증** — [`속도개선.md` §10](./속도개선.md) · 배포 후 Network 확인 (`?_rsc` 감소 · `comments` GET 0 · `edit` 자동 prefetch 없음 · `x-vercel-id` icn1)
3. **검수 잔여** — 아래 「Notion 검수 미완료」 4건 + 티켓 노출 정책
4. **M 모바일 Black** — [`전체시안분석.md` §4.9](./전체시안분석.md) (탭바·App01~39 · White 제외 · I-06=App04)
5. (여유) **E 잔여** — 장르칩 · LP/CD 실물 SKU
6. **토스 심사** — 라이브 키·웹훅·결제 E2E·전자청약

### Notion 검수 미완료 (2026-12-02)

출처: Notion 「코할 홈페이지 개편」 · 정리 [`전체시안분석.md` §10](./전체시안분석.md).  
32건 중 코드로 고칠 수 있는 항목은 모두 로컬 반영. 아래는 정보·데이터·결정이 있어야 진행되는 잔여.

| # | 항목 | 상태 | 필요한 것 |
|---|------|------|-----------|
| H-03 | 교환·반품 주소가 `"-"` | 미완료 | 주소 텍스트. 위치: 푸터 하단 「이용안내」 팝업 · `/guide` · `src/data/usageGuide.ts` 32행 |
| S-04 | 상품명 날짜 ≠ 실제 일정 | 미완료 | DB `products` 데이터. 예: 상품명 `[08/01]` · 일정 2026.09.15. 어드민에서 수정 |
| S-06 | 상품명 날짜 형식 혼재 `[08/01]` / `[07.18]` | 미완료 | 통일할 형식 결정 후 상품명 일괄 수정 |
| C-03 | 매거진 발행 0건이라 메인·피처·최신 영역이 빔 | 미완료 | 콘텐츠. 기사 발행 시 해소 |

메모(번호 없음): **종료된 공연 티켓**을 스토어 목록에 계속 노출할지 정책 결정 필요. 현재는 품절이어도 목록 유지(`productSearch.ts`).

### 로컬 완료 · 화면 미확인

MY 드롭다운 · `/search` 결과 · 뮤직 홈 NEW 배지·「무료 스트리밍」 · 아티스트 목록(브레드크럼·placeholder·빈 썸네일) · 매거진 메인 타이틀 · 아티스트 상세 「발매 예정」 박스 제거.  
데이터 의존: 인기 태그(발행 매거진 해시태그 필요) · 타임테이블 NOW(진행 중 대표 티켓 필요).

### 신규 기능 구현 시 (필수)

> `디자인작업완료.md` → **「성능·쿼리 필수 규칙」** + [`속도개선.md`](./속도개선.md) (**§10 잔여 포함**)  
> 공개 읽기=`createPublicClient` · **공개 page에 서버 Auth 금지** · `select("*")` 금지(목록) · `Promise.all` · `SmartImage`/업로드 리사이즈 · 무거운 UI `dynamic`  
> **사후 속도 패치에 의존하지 말 것.**

### 확정 규칙 (바꾸지 말 것)

- 포함된 플레이리스트 — **안 함**  
- THINK 비추천 — **안 함** · 급상승 = 최근 **72h·추천순**  
- LP/카세트 실물 SKU — 연동 전 시안 하드코딩 **표시 안 함**  
- 디지털 형식 칩 — **등록된 파일만** MP3/WAV/FLAC  
- Hero 은하 레거시 파일 — **삭제 금지**  
- I-04 약관 모달 — **재작업 금지**  

---

## 0) PC 전환 체크리스트

### A. 코드
1. `git pull` (또는 이번 PC에서 커밋·푸시 후 pull)
2. `npm install` → `.env.local` 확인
3. `npm run dev` — **CSS/JS 404:** `next dev` 중 `npm run build` 하지 말 것 → 종료 → `.next` 삭제 → 재시작  
4. 작업 전: `디자인작업완료.md` 핸드오프 · `전체시안분석.md` · 성능 규칙

### B. Supabase SQL (실행함)

| 파일 | 용도 |
|------|------|
| `add_order_cs_requests.sql` | CS 요청·상태이력 |
| `add_stock_adjustment_logs.sql` | 수기 재고 조정 |
| `add_product_category.sql` | IN STORE category/subcategory |
| `add_exchange_stock_hold.sql` | 교환 hold RPC |
| `add_tip_reports.sql` | 제보·tips 버킷 |
| `add_product_show_stock.sql` | `show_stock` |
| `update_storage_buckets_1gb.sql` / `update_tips_file_size_1gb.sql` | Storage 1GB |
| `add_think_board.sql` · `add_think_comments.sql` · flair/replies SQL | THINK |
| `add_dj_set_tracks.sql` | DJ SET |
| `add_product_ticket_meta.sql` · `add_ticket_map_packages.sql` | 티켓 메타·지도·패키지 |
| `add_music_digital_sales.sql` · `add_music_download_flac.sql` · `add_music_e_deep.sql` | 디지털 음원 |
| `add_album_type_mixtape.sql` | mixtape 유형 |
| `add_magazine_blocks.sql` 등 | 매거진 |
| **`add_perf_indexes.sql`** | **성능 핫패스 인덱스 (실행함 · think_comments 포함)** |
| **`add_album_supporters_user_unique.sql`** | **Supported by 유저·앨범 유니크 (실행함)** |
| `add_order_shipping.sql` · `alter_restore_stock_preparing.sql` | 배송·재고복구 |
| `add_tip_author_nickname.sql` | 제보 별명 컬럼 (실행함) |

> `is_published` / `is_sale` — `add_products.sql` 초기 스키마. 별도 SQL 불필요.

### C. 환경 변수
`NEXT_PUBLIC_SUPABASE_*` · `SUPABASE_SERVICE_ROLE_KEY` · `TOSS_*` · `YOUTUBE_API_KEY` · 카카오 OAuth · **`NEXT_PUBLIC_NAVER_MAP_CLIENT_ID`**  
변경 후 Vercel **Redeploy** 필요.

**네이버 지도** — Ncloud Web 서비스 URL에 `localhost` · `korea-harlem.vercel.app` · 커스텀 도메인 등록.  
**YouTube API** — HTTP 리퍼러에 동일 도메인. 도메인 변경 시 둘 다 추가.

---

## 1) 현재 우선순위 로드맵 (2026-11-30)

| 순위 | 항목 | 상태 |
|------|------|------|
| **P0** | **A 홈 Figma QA** (PC+모바일) | 골격 적용 · QA 남음 |
| **P1** | **E 잔여** (Supported by 구매체크 · 장르칩 · LP SKU) | 잔여 |
| **P1** | **토스 심사** (라이브 키·웹훅·E2E) | 잔여 |
| **P1** | **M 모바일 Black** (§4.9) | White 제외 |
| **P2** | I-06 = M App 04 | 시안 `328:630` |
| **유지** | B/C/D/E/F/G/H/I(바) 버그·픽셀 · **신규는 성능 규칙** | — |

### 공개 메뉴 IA (확정 · 반영됨)

| 순서 | 메뉴 | 경로 | 비고 |
|------|------|------|------|
| 1 | **In Store** | `/sale` | Shop All = 전체 · Merch/CD/Ticket 하위 |
| 2 | **Music** | `/music` | 앨범 `/music/album/[id]` · More → `/artists` |
| 3 | **Think** | `/think` | 시안 입힘·배포 |
| 4 | **Magazine** | `/magazine` | **본기능 배포** · culture/news는 redirect 호환 |

**진열/판매/재고:** `is_published` · `is_sale` · 사이즈 재고 · `show_stock` — Cafe24형 (상세는 예전 표와 동일, 코드 유지).

---

## 2) 잔여 백로그 (할 일만)

### A 홈
- [ ] Figma `136:245` PC(A-01) · 모바일(A-02) **픽셀·카피 QA 마감**
- [ ] QA 후 `디자인작업완료.md`에 **A 완료** 판정 기록

### E Music 잔여
- [x] 결제 시 **Supported by 자동 등록** + 6명 초과 가로 슬라이드 (2026-11-30)
- [ ] **장르 칩** 고도화 (최종 장르 리스트)
- [ ] **LP/CD 실물 SKU** 연동 후 시안 옵션 재노출
- [ ] (선택) My Music 다운로드 기간·횟수 — 정책 미입력
- [x] `supabase/add_album_supporters_user_unique.sql` 실행 — 유저·앨범 중복 방지 인덱스

### I / 플레이어
- [ ] I-06 **모바일 풀스크린** = M App 04 (`328:630`)
- [ ] I-06 가사 패널 **시안 정합** 확인 (바 패널 1차 연결됨)

### 토스 · 운영
- [ ] 테스트 결제 E2E · **라이브 키** · 웹훅 · Admin 환불 1회
- [ ] 이용약관 ↔ `/guide` 환불 문구 정합성
- [ ] 토스 전자청약·심사 URL 제출
- [ ] (도메인 후) Resend SMTP · Site URL·Redirect·YouTube/Ncloud 도메인 추가

### 기타 (후순위·제품 결정)
- [ ] Admin 기존 상품 카테고리 일괄 지정 · Admin 메뉴 분류
- [ ] `/events` · `/search` · `/collection` · `/works` 유지/폐기
- [ ] 앨범 댓글/평가 · 예약 업로드 · 한정판매 · 아티스트 알림
- [ ] **M 모바일 Black** — [`전체시안분석.md` §4.9](./전체시안분석.md) 배치 M-α~η
- [ ] L 화이트 · M White (미착수)

### 제외 확정
- ~~포함된 플레이리스트~~ · ~~THINK 비추천~~

---

## 3) 토스페이먼츠 심사 체크리스트

> 심사 URL: `https://korea-harlem.vercel.app` (도메인 후 교체) · Auth SMTP와 무관

| 구분 | 항목 | 상태 |
|------|------|------|
| **상품** | 진열함+판매함+재고 상품 1개+ | [ ] |
| | 상품 이미지 고유·가독 | [ ] |
| | 상세 배송·환불 정책 | [x] `ProductPolicyNotice` |
| **Footer** | 상호·사업자·통신판매·대표·주소·전화·이메일 | [x] |
| **약관** | 이용약관·개인정보·이용안내 | [x] |
| | 약관 ↔ `/guide` 환불 정합성 | [ ] |
| **결제** | 비회원 구매·주문조회 | [x] |
| | 테스트 결제 E2E | [ ] |
| | 라이브 키 + 웹훅 | [ ] |
| | Admin 환불·취소 1회 | [ ] |
| **신청** | 전자청약 + 심사 URL | [ ] |

**Footer:** 대표 장재혁 · 서울 마포구 동교로 183-6, 104호 · 010-5828-5171 · koreaharlem@gmail.com · `Footer.tsx`

---

## 4) 계정 · Auth (잔여만)

- [x] 비밀번호/아이디 찾기 UI · 배포 · Recovery 템플릿 · URL Configuration  
- [ ] `/forgot-password` → 메일 → 재설정 **E2E**  
- [ ] (선택) Confirm signup 템플릿 · Subject 한글화  
- [ ] **Resend SMTP** — 커스텀 도메인 DNS 후 (아래)

| 단계 | 작업 | 상태 |
|------|------|------|
| 1 | Resend 가입 · API Key | [ ] |
| 2 | Domains DNS Verify | [ ] |
| 3 | Supabase SMTP (`smtp.resend.com:465`) | [ ] |
| 4 | Site URL·Redirect·YouTube·Ncloud에 새 도메인 | [ ] |

---

## 5) 커머스 · CS (잔여만)

**완료:** 주문·토스·비회원 조회·재고·회원 CS·교환 hold·진열/판매·품절 숨김·`show_stock`·비회원 CS API 배포

- [ ] 비회원 CS E2E (배송중/완료 → Admin 처리)
- [ ] (선택) 비회원 배송 전 취소 · 교환 차액
- [ ] 라이브 키·웹훅 (심사 후)

---

## 6) QA 스모크 (짧게)

- [ ] A 홈: PC 섹션 순서 Magazine→Party… · 모바일 Party 앞 · More 링크  
- [ ] In Store 필터 · 품절 숨김 · 진열/판매안함  
- [ ] Music: 재생→I-06 · 디지털 결제→My Music 다운로드  
- [ ] THINK / Magazine 목록·상세  
- [ ] 티켓 지도 (네이버 키) · 장바구니·체크아웃  
- [ ] `/forgot-password` · `/order-inquiry` CS  

---

## 7) 한 줄 요약 — 지금

1. **`디자인작업완료.md` 핸드오프 + 성능 규칙** 읽고  
2. **A 홈 Figma QA** 마감 →  
3. E 잔여 / 토스 심사 →  
4. 새 코드는 **처음부터 속도 규칙** (`속도개선.md`)

---

## 부록 — 주요 경로 (빠른 참조)

| 구분 | 경로 |
|------|------|
| 홈 | `src/app/page.tsx` · `src/components/home/*` |
| 성능 public client | `src/lib/supabase/public.ts` |
| 세션 cache | `src/lib/auth/session.ts` |
| 상품 목록 | `src/lib/productSearch.ts` |
| SmartImage | `src/components/ui/SmartImage.tsx` |
| 인덱스 SQL | `supabase/add_perf_indexes.sql` |
| Music / THINK / Magazine | `src/app/music/**` · `think/**` · `magazine/**` |
| 플레이어 | `MusicPlayer` · `DjSetBar` · `PlayerContext` · `DjSetContext` |

---

*최신화: 2026-11-30 — A 골격·속도 1차·배포된 B/C/D/E 기준으로 TODO 재정비. 예전「미커밋·Coming Soon」서술은 제거.*
