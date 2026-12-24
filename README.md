# CDRI Books

## 프로젝트 개요

카카오 Daum 책 검색 REST API로 도서를 찾고, 상세검색·검색 기록·찜 목록을 다루는 웹 앱입니다. 검색 결과와 내가 찜한 책은 한 번에 10권씩 무한 스크롤로 이어 보여 줍니다.

배포된 화면은 [https://cdri-books.cdri-books.workers.dev/](https://cdri-books.cdri-books.workers.dev/) 에서 바로 확인할 수 있습니다.

## 실행 방법 및 환경 설정

Node.js 22가 필요합니다.

```bash
npm install
cp .env.example .env
npm run dev
```

`.env`에는 카카오 REST API 키를 넣습니다. `.env`는 gitignore되어 커밋하지 않습니다. 키는 `VITE_` 없이 `KAKAO_REST_API_KEY`로 두고, 브라우저 번들에 넣지 않습니다.

```bash
# .env.example
KAKAO_REST_API_KEY=
```

프론트는 같은 출처의 `/api/books`로만 요청합니다. 개발 서버, preview 서버, Cloudflare Worker가 허용한 파라미터만 카카오로 넘기고, `Authorization: KakaoAK` 헤더는 서버 쪽에서 붙입니다.

자주 쓰는 명령:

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

FSD v2.1을 따릅니다. 빈 레이어 폴더는 미리 만들지 않습니다.

```
src/
├─ app/                         # 앱 시작, QueryClient, 라우터, 공통 레이아웃
│  ├─ layouts/                  # 헤더, 스킵 링크, 검색·아코디언 세션
│  ├─ providers/                # QueryClient 기본값
│  └─ styles/                   # Tailwind v4, Figma 토큰, @theme
├─ pages/
│  ├─ book-search/              # 검색 조건, 결과, 로딩·에러·빈 상태
│  └─ favorites/                # 찜 목록과 빈 상태
├─ features/
│  ├─ search-books/             # 검색창, URL 검색 조건, 전체/상세 배타
│  ├─ manage-search-history/    # 검색 기록 최대 8개
│  ├─ detail-search/            # 상세 검색 팝업
│  ├─ search-flow/              # 검색 흐름 상태머신
│  ├─ load-more-books/          # 목록 바닥 감지 sentinel
│  └─ toggle-favorite/          # 찜 하트
├─ entities/
│  └─ book/                     # 검색 API, Book 정규화, 도서 행·아코디언, 찜 스냅샷
└─ shared/
   ├─ api/                      # fetch 래퍼
   ├─ config/                   # /api/books 경로
   ├─ lib/                      # 가격 포맷, unknown 검증
   └─ ui/                       # Button, EmptyState, ErrorState
server/                         # 도서 검색 프록시. Vite 개발·preview와 Worker가 같이 씀
worker/                         # Cloudflare Worker. /api/books 처리 후 정적 자산으로 넘김
wrangler.jsonc                  # Worker 이름 cdri-books, SPA fallback, secret 이름
```

경로 별칭은 `@/*` → `./src/*` 입니다.

### 구조 결정

- FSD v2.1을 따르고 `widgets` 레이어는 쓰지 않습니다. 화면이 도서 검색과 내가 찜한 책 두 개뿐이라 처음엔 단순하게 둡니다. 경계는 Steiger로 검사하며 `fsd/forbidden-imports`, `fsd/no-public-api-sidestep`, `fsd/public-api`만 error입니다.
- 헤더는 `app`의 공통 레이아웃에 둡니다. 도서 목록 컨테이너는 그 목록을 쓰는 `pages` 안에 두고, 목록 아이템(도서 행)은 `entities/book`에 둡니다.
- 도서 행의 하트는 `features/toggle-favorite`입니다. `BookListItem`은 하트 자리를 슬롯으로 받고, 페이지가 `ToggleFavorite`를 끼워 넣습니다.
- 상태는 역할별로 나눕니다. 검색 조건은 URL의 `{ query, target? }`, 검색 결과는 TanStack Query, 팝업·드롭다운 같은 화면 전이는 XState v5, 검색 기록과 찜은 `localStorage`가 맡습니다. 찜은 찜한 순간의 책 정보를 같이 저장합니다.
- 제품 코드에 `useEffect`를 쓰지 않습니다. 이벤트 핸들러, React Query, 상태머신, `key` 재생성으로 흐름을 선언적으로 맞춥니다.
- 768px 이하에서는 헤더, 검색창, 도서 행, 아코디언이 줄바꿈됩니다. Figma에 모바일 화면이 없어 이 중단점은 직접 정했습니다.

## 라이브러리 선택 이유

- **Vite + React 19 + TypeScript**: 과제 필수 스택이고, SPA에 필요한 설정이 적습니다. 타입으로 카카오 응답과 도메인 모델을 경계에서 나눕니다.
- **TanStack Query v5**: 검색 결과 같은 서버 상태를 캐시, 로딩, 에러, 무한 스크롤과 함께 다루기 위해 씁니다.
- **React Router v7**: `/`와 `/favorites`를 헤더 메뉴와 뒤로가기로 오가게 하고, 검색 조건을 URL에 둡니다.
- **XState v5**: 검색 기록 드롭다운과 상세 검색 팝업처럼 갈래가 있는 화면 흐름을 한곳의 전이 규칙으로 모읍니다.
- **Tailwind CSS v4 (`@tailwindcss/vite`)**: 런타임 CSS-in-JS보다 오버헤드가 없고, 빌드 시 하나의 최소 CSS 번들만 만듭니다. Figma 토큰은 `src/app/styles/tokens.css`의 `@theme`에 매핑해 컴포넌트에 hex 값을 직접 쓰지 않습니다.
- **Steiger**: FSD 아래 방향 의존, 슬라이스 격리, 공개 API를 자동으로 검사합니다.
- **Vitest + Testing Library**: 검색, 기록, 찜, 접근성, 리렌더 같은 인수 기준을 브라우저 없이 빠르게 고정합니다.

### 의도적으로 도입하지 않은 것

- **전역 클라이언트 스토어(Zustand/Redux 등)**: 서버 상태는 Query, 검색 조건은 URL, UI 전이는 XState, 영속 데이터는 `localStorage`로 역할이 이미 나뉩니다.
- **리스트 가상화 라이브러리**: 카카오 책 검색 API는 `page` 1~50(`size=10`, 최대 500건)으로 상한이 있습니다. 가변 높이 아코디언과 스크롤 복원 복잡도를 고려해 행 단위 `React.memo`와 이미지 지연 로딩으로 최적화했습니다.

## 강조하고 싶은 기능

### 성능 최적화

- 라우트는 `React.lazy`와 `Suspense`로 코드 스플리팅합니다.
- 도서 행은 `React.memo`로 감싸고, 찜·아코디언 콜백 참조를 안정화해 형제 행이 불필요하게 다시 그려지지 않게 합니다. 렌더 카운트 테스트로 확인합니다.
- 표지 이미지는 `loading="lazy"`, `decoding="async"`, 고정 크기로 두어 CLS를 줄입니다.
- TanStack Query는 `staleTime: 60s`, `gcTime: 5m`, `refetchOnWindowFocus: false`로 두고, 검색 조건이 바뀌면 `AbortSignal`로 이전 요청을 취소합니다.

### UX 디테일 및 엣지 케이스

- 한글 IME 조합 중 Enter는 검색을 한 번만 실행합니다. 검색창과 상세검색 입력은 `autoComplete="off"`로 브라우저 기본 자동완성 팝업을 막습니다.
- 전체 검색과 상세 검색은 동시에 진행하지 않습니다. 한쪽을 시작하면 다른 쪽 조건은 초기화합니다.
- 검색 기록은 최대 8개이고, 같은 검색어는 맨 앞으로 옮깁니다.
- 할인가가 없으면 할인가를 숨기고 원가만 보여 줍니다.
- 내가 찜한 책으로 갔다가 돌아오면 검색 결과, 스크롤 위치, 아코디언 펼침이 유지됩니다.

### 접근성 · 반응형 · 보안

- 본문으로 건너뛰는 스킵 링크가 있습니다. 상세검색 팝업은 포커스를 가두고, Escape로 닫으면 상세검색 버튼으로 돌아갑니다.
- 검색 기록은 아래 화살표로 목록에 들어가고, 포커스가 목록 안에 있는 동안 닫히지 않습니다.
- 하트 버튼은 `44×44px` 터치 영역을 두고, 본문 색 대비는 테스트로 확인합니다. 768px 이하에서는 모바일 레이아웃으로 바뀝니다.
- `/api/books` 서버 프록시가 카카오 키를 붙여, API 키가 브라우저에 노출되지 않습니다.

### 테스트 및 CI

- Vitest와 Testing Library로 55개 파일, 218개 테스트를 돌립니다.
- FSD 경계는 Steiger로 검사하고, GitHub Actions가 타입 검사·린트·테스트·빌드를 자동으로 검증합니다.

## 테스트

단위 테스트는 Vitest와 Testing Library로 돌립니다. 검색, 기록, 상세 검색, 찜, 로딩·에러·빈 결과, 캐시, 키보드 조작, 리렌더를 확인합니다.

```bash
npm run test
```

브라우저에서 직접 볼 때는 `npm run dev` 후 `http://localhost:5173`을 엽니다. `.env`에 키가 없으면 `/api/books` 요청이 실패하므로, 검색 결과 화면은 키가 있을 때 확인합니다.

## Cloudflare 배포

Cloudflare 계정 `cdri-books`에 Worker `cdri-books`로 올립니다. Vite로 만든 `dist`는 Workers Static Assets로 제공하고, `/api/books`만 Worker가 처리합니다. `/favorites`처럼 React Router 경로를 새로고침해도 `index.html`이 열립니다.

카카오 키는 Worker secret `KAKAO_REST_API_KEY`로만 둡니다. `wrangler.jsonc`의 `vars`나 브라우저 번들에 넣지 않습니다.

```bash
npx wrangler login
npx wrangler secret put KAKAO_REST_API_KEY
npm run deploy
```

로컬에서 Worker와 같은 방식으로 보려면 `.env`에 키를 둔 뒤 아래를 실행합니다. `.env`와 `.dev.vars`는 커밋하지 않습니다.

```bash
npm run preview:cf
```

`npm run dev`는 Vite 개발 서버 프록시를 씁니다.
