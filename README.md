# CDRI Books

## 프로젝트 개요

카카오 Daum 책 검색 REST API를 연동해 도서를 검색하고 상세검색, 최근 검색 기록, 내가 찜한 책 목록을 관리하는 웹 앱입니다. 검색 결과와 찜 목록 모두 10권 단위로 무한 스크롤을 지원합니다.

배포된 화면은 [https://cdri-books.cdri-books.workers.dev/](https://cdri-books.cdri-books.workers.dev/)에서 확인할 수 있습니다.

## 실행 방법 및 환경 설정

Node.js 22 환경에서 실행합니다.

```bash
npm install
cp .env.example .env
npm run dev
```

`.env` 파일에 카카오 REST API 키를 넣어두면 바로 동작합니다. `.env`는 `.gitignore`에 포함되어 있어 저장소에 올라가지 않습니다. 환경 변수 이름에 `VITE_` 접두사를 붙이지 않은 이유는 API 키가 클라이언트 번들에 섞여 들어가는 일을 막기 위해서입니다.

```bash
# .env.example
KAKAO_REST_API_KEY=
```

프론트엔드는 같은 출처의 `/api/books` 경로로만 요청을 보냅니다. Vite 개발·preview 서버와 Cloudflare Worker가 허용된 쿼리 파라미터만 추려 카카오 API로 전달하면서 `Authorization: KakaoAK` 헤더를 서버 측에서 붙여주는 구조입니다.

자주 쓰는 스크립트는 다음과 같습니다.

```bash
npm run typecheck
npm run lint
npm run lint:boundaries
npm run test
npm run build
npm run preview:cf
npm run deploy
```

## 폴더 구조 및 주요 코드 설명

FSD v2.1 구조를 기준으로 잡았고 당장 쓰지 않는 빈 레이어 폴더는 만들지 않았습니다. 경로 별칭은 `@/*` → `./src/*`입니다.

```
src/
├─ app/                         # 앱 진입점, QueryClient, 라우터, 공통 레이아웃
│  ├─ layouts/                  # 헤더, 스킵 링크, 검색·아코디언 세션 유지
│  ├─ providers/                # QueryClient 기본 설정
│  └─ styles/                   # Tailwind CSS v4, Figma 디자인 토큰(@theme)
├─ pages/
│  ├─ book-search/              # 도서 검색 화면(검색 조건, 결과, 로딩·에러·빈 상태)
│  └─ favorites/                # 내가 찜한 책 목록과 빈 상태
├─ widgets/
│  ├─ book-search-panel/        # 검색 폼, 최근 검색 기록, 상세검색 조합
│  └─ book-list/                # 검색과 찜 화면의 공통 도서 목록
├─ features/
│  ├─ search-books/             # 검색창, URL 검색 조건 동기화, 전체/상세 배타 처리
│  ├─ manage-search-history/    # 최근 검색 기록(최대 8건)
│  ├─ detail-search/            # 상세 검색 팝업
│  ├─ search-flow/              # 검색 UI 흐름 상태머신
│  ├─ load-more-books/          # 무한 스크롤 바닥 감지 sentinel
│  └─ toggle-favorite/          # 도서 찜 토글 버튼
├─ entities/
│  └─ book/                     # 카카오 API 호출, 도메인 정규화, 도서 행·아코디언, 찜 스냅샷
└─ shared/
   ├─ api/                      # fetch 래퍼
   ├─ config/                   # API 엔드포인트 상수
   ├─ lib/                      # 가격 포맷, unknown 응답 검증
   └─ ui/                       # Button, EmptyState, ErrorState, ResultCount
server/                         # 도서 검색 프록시(Vite 개발·preview 서버와 Worker 공용)
worker/                         # Cloudflare Worker(/api/books 처리 후 정적 자산 서빙)
wrangler.jsonc                  # Worker 설정(cdri-books, SPA fallback, secret)
```

### 구조 설계 메모

- **검색 입력과 결과 분리** — `BookSearchPanel`은 일반 검색, 최근 검색어 선택, 상세검색을 하나의 검색 조건으로 전달합니다. 검색 페이지는 이 조건을 URL에 반영하고 결과를 조회합니다.
- **공통 도서 목록** — 검색과 찜 화면의 도서 행 구성이 같아 `BookList`에서 `BookListItem`과 찜 버튼을 조합합니다. 찜 버튼은 슬롯으로 전달해 엔티티가 피처에 의존하지 않도록 했습니다. 검색은 서버에서 다음 10권을 요청하고 찜은 저장된 목록에서 10권씩 더 보여 주므로 페이지네이션은 각 페이지에 두었습니다.
- **역할별 상태 분리**: 검색 조건(`query`, `target`)은 URL에, 서버 응답 캐시는 TanStack Query에, 검색 기록 드롭다운이나 상세검색 팝업 같은 화면 전이는 XState v5에, 최근 검색어와 찜 목록은 `localStorage`에 맡겼습니다. 찜 목록은 나중에 API 검색 결과가 달라져도 화면이 깨지지 않도록 찜한 시점의 도서 정보를 스냅샷으로 함께 저장합니다.
- **제품 코드에서 `useEffect` 배제**: 부수 효과 추적이 꼬이지 않도록 제품 코드에서는 `useEffect`를 린트 규칙으로 막았습니다. 대신 이벤트 핸들러, React Query, XState 머신, `key` 재생성, 콜백 ref 정리 함수로 흐름을 처리합니다.
- **반응형 중단점**: Figma 시안에 모바일 화면이 따로 없어 768px 이하에서 헤더, 검색창, 도서 행, 아코디언이 자연스럽게 줄바꿈되도록 레이아웃을 보완했습니다.

## 라이브러리 선택 이유

- **Vite + React 19 + TypeScript**: 과제 필수 스택에 맞춰 가볍게 구성했습니다. 외부 카카오 API 응답 타입과 앱 내부 도메인 모델(`Book`)을 정규화 경계에서 분리해 컴포넌트 쪽으로 불완전한 데이터가 넘어오지 않게 했습니다.
- **TanStack Query v5**: 검색 결과 캐싱, 로딩·에러 상태, 무한 스크롤 페이지네이션을 일관되게 관리하기 위해 사용했습니다.
- **React Router v7**: `/`와 `/favorites` 간 이동과 브라우저 뒤로가기를 자연스럽게 처리하고 검색 조건을 URL 쿼리스트링과 동기화합니다.
- **XState v5**: 검색창 포커스, 최근 검색어 드롭다운, 상세검색 팝업처럼 서로 겹치면 안 되는 UI 전이를 명시적인 상태머신으로 묶어 예외 상태를 줄였습니다.
- **Tailwind CSS v4 (`@tailwindcss/vite`)**: 런타임 스타일 계산 없이 빌드 시점에 단일 CSS 번들로 떨어져 가볍습니다. Figma 색상·타이포 토큰은 `src/app/styles/tokens.css`의 `@theme`에 매핑해 컴포넌트 안에서 hex 값을 직접 쓰지 않도록 맞췄습니다.
- **oxlint & Steiger**: `oxlint`로 빠른 코드 정적 검사와 `useEffect` 금지 규칙을 돌리고 `Steiger`로 FSD 의존성 경계를 자동으로 검사합니다.
- **Vitest + Testing Library**: 검색 흐름, 기록 관리, 찜, 키보드 접근성, 리렌더 횟수 같은 핵심 동작을 빠르게 회귀 검증하기 위해 구성했습니다.

### 의도적으로 넣지 않은 것

- **전역 상태 관리 라이브러리(Zustand, Redux 등)**: 서버 상태(React Query), 검색 조건(URL), UI 전이(XState), 영속 데이터(`localStorage`)로 이미 역할이 명확히 나뉘어 있어 별도 전역 스토어를 추가하면 오히려 관리 지점만 늘어납니다.
- **리스트 가상화 라이브러리**: 카카오 책 검색 API는 `page` 1~50(`size=10`, 최대 500건)으로 응답 상한이 정해져 있습니다. 가변 높이 아코디언과 스크롤 복원까지 얽히는 가상화 복잡도를 감수하기보다 행 단위 `React.memo`와 이미지 지연 로딩으로 실용적인 성능을 확보하는 쪽을 택했습니다.

## 강조하고 싶은 기능

### 성능 최적화

- 도서 검색 페이지와 내가 찜한 책 페이지를 `React.lazy`와 `Suspense`로 분리해 초기 번들 크기를 줄였습니다.
- 도서 행 컴포넌트를 `React.memo`로 감싸고 찜·아코디언 콜백 참조를 안정화해 한 행의 상태가 바뀔 때 형제 행이 불필요하게 다시 그려지지 않도록 했습니다. 이 동작은 렌더 카운트 테스트로 검증합니다.
- 도서 표지 이미지에 `loading="lazy"`와 `decoding="async"`, 고정 크기를 지정해 초기 로딩 부담과 레이아웃 흔들림(CLS)을 줄였습니다.
- TanStack Query에 `staleTime: 60s`, `gcTime: 5m`, `refetchOnWindowFocus: false`를 적용하고 검색 조건이 바뀔 때 `AbortSignal`로 이전 요청을 취소해 불필요한 네트워크 호출을 막았습니다.

### UX 디테일과 엣지 케이스

- 한글 IME 조합 중 Enter를 눌러도 검색이 중복 실행되지 않도록 처리했고 검색창과 상세검색 입력창에 `autoComplete="off"`를 적용해 브라우저 기본 자동완성 팝업이 최근 검색어 목록을 가리지 않게 했습니다.
- 전체 검색과 상세 검색은 배타적으로 동작합니다. 한쪽 검색을 실행하면 반대쪽 조건을 비워 혼동을 줄였습니다.
- 최근 검색 기록은 최대 8건까지 유지되며 같은 검색어를 다시 입력하면 중복 추가하지 않고 맨 앞으로 올립니다.
- 할인가가 없는 도서는 할인가 영역을 숨기고 원가만 표시합니다.
- 내가 찜한 책 탭으로 이동했다가 도서 검색으로 돌아와도 이전 검색 결과, 스크롤 위치, 펼쳐둔 아코디언 상태가 그대로 복원됩니다.
- `localStorage` 용량 초과(`QuotaExceededError`)나 스토리지 차단(`SecurityError`) 상황에서도 예외가 화면으로 번지지 않도록 쓰기 로직을 방어했고 찜 저장에 실패하면 이전 상태를 그대로 유지합니다.

### 접근성, 반응형, 보안

- 키보드 사용자를 위한 본문 건너뛰기(Skip Link)를 두었습니다. 상세검색 팝업은 열려 있는 동안 포커스를 내부에 가두고 Escape로 닫으면 상세검색 버튼으로 포커스를 돌려보냅니다.
- 검색창에서 아래 방향키로 최근 검색어 목록에 진입할 수 있고 목록 안에 포커스가 머무는 동안 드롭다운이 닫히지 않습니다.
- 찜 하트 버튼은 모바일 터치 편의성을 위해 `44×44px` 터치 영역을 확보했고 본문 텍스트 명도 대비를 테스트로 확인합니다.
- `/api/books` 서버 프록시에서만 카카오 API 키를 주입하므로 브라우저 네트워크 탭이나 번들에 키가 노출되지 않습니다.

### 테스트와 CI

- Vitest와 Testing Library로 동작과 접근성을 검증하고, Playwright로 실제 Chromium의 렌더링과 터치 동작을 검사합니다.
- GitHub Actions CI에서 타입 검사(`typecheck`), 코드 린트(`oxlint`), FSD 경계 검사(`steiger`), 테스트, 프로덕션 빌드를 자동으로 검증합니다.

## 테스트 실행

```bash
npm run test
npx playwright install chromium
npm run test:browser
```

로컬 브라우저에서 확인할 때는 `npm run dev` 실행 후 `http://localhost:5173`으로 접속합니다. `.env`에 `KAKAO_REST_API_KEY`가 비어 있으면 `/api/books` 요청이 실패하므로 실제 검색 결과를 보려면 키를 먼저 채워야 합니다.

## Cloudflare 배포

Cloudflare 계정 `cdri-books`의 Worker `cdri-books`에 배포합니다. Vite 빌드 산출물(`dist`)은 Workers Static Assets로 서빙하고 `/api/books` 요청만 Worker가 가로채 카카오 API로 프록시합니다. `/favorites` 같은 클라이언트 라우트를 새로고침해도 SPA fallback 설정 덕분에 `index.html`이 정상 응답합니다.

카카오 키는 `wrangler.jsonc`의 일반 변수나 프론트엔드 번들에 넣지 않고 Worker secret(`KAKAO_REST_API_KEY`)으로만 등록해 사용합니다.

```bash
npx wrangler login
npx wrangler secret put KAKAO_REST_API_KEY
npm run deploy
```

로컬에서 Cloudflare Worker와 동일한 환경으로 미리 보려면 `.env`에 키를 둔 상태에서 아래 명령을 실행합니다. `.env`와 `.dev.vars`는 커밋하지 않습니다.

```bash
npm run preview:cf
```
