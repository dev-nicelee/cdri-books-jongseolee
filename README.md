# CDRI Books

## 프로젝트 개요

카카오 Daum 책 검색 API로 도서를 찾고, 찜한 책을 모아 보는 웹 앱입니다. 검색 조건은 URL에 두고, 검색 기록과 찜은 브라우저에 저장합니다. 검색 결과와 내가 찜한 책 목록은 한 번에 10권씩 무한 스크롤로 이어 보여 줍니다.

## 실행 방법 및 환경 설정

Node.js가 필요합니다.

```bash
npm install
cp .env.example .env
npm run dev
```

`.env`에는 카카오 REST API 키를 넣습니다. `.env`는 커밋하지 않습니다. 키는 `VITE_` 없이 `KAKAO_REST_API_KEY`로 두고, 브라우저 번들에 넣지 않습니다.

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
```

## 폴더 구조 및 주요 코드 설명

FSD v2.1을 따릅니다. 빈 레이어 폴더는 미리 만들지 않습니다.

```
src/
├─ app/                         # 앱 시작, QueryClient, 라우터, 공통 레이아웃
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
   └─ ui/                       # Button, EmptyState, ErrorState
server/                         # 도서 검색 프록시. Vite 개발·preview와 Worker가 같이 씀
worker/                         # Cloudflare Worker. /api/books 처리 후 정적 자산으로 넘김
wrangler.jsonc                  # Worker 이름 cdri-books, SPA fallback, secret 이름
```

경로 별칭은 `@/*` → `./src/*` 입니다.

FSD 경계는 Steiger로 검사합니다. `fsd/forbidden-imports`, `fsd/no-public-api-sidestep`, `fsd/public-api`만 error입니다.

### 구조 결정

- `widgets` 레이어는 쓰지 않습니다. 화면이 도서 검색과 내가 찜한 책 두 개뿐이고, FSD v2.1은 처음엔 단순하게 두라고 하기 때문입니다.
- 헤더는 `app`의 공통 레이아웃에 둡니다.
- 도서 목록 컨테이너는 그 목록을 쓰는 `pages` 안에 둡니다.
- 목록 아이템(도서 행)은 `entities/book`에 둡니다.
- 도서 행의 하트는 `features/toggle-favorite`입니다. 도서 행은 하트 자리를 슬롯으로 받고, 페이지가 찜 토글을 끼워 넣습니다.
- 검색 조건은 URL의 `{ query, target? }`에 둡니다. `target`이 있으면 상세 검색, 없으면 전체 검색입니다.
- 검색 기록과 찜은 `localStorage`에 둡니다. 찜은 찜한 순간의 책 정보를 같이 저장합니다.
- 검색 결과와 찜 목록은 한 번에 10권씩 보여 주고, 목록 바닥에 닿으면 다음 10권을 이어 붙입니다.
- 768px 이하에서는 헤더, 검색창, 도서 행, 아코디언이 줄바꿈됩니다. Figma에 모바일 화면이 없어 이 중단점은 직접 정했습니다.

## 라이브러리 선택 이유

- **Vite + React + TypeScript**: 과제 필수 스택이고, SPA에 필요한 설정이 적습니다.
- **TanStack Query v5**: 검색 결과 같은 서버 상태를 캐시, 로딩, 에러와 함께 다루기 위해 씁니다.
- **React Router**: `/`와 `/favorites`를 헤더 메뉴와 뒤로가기로 오가게 하고, 검색 조건을 URL에 둡니다.
- **XState v5**: 검색 기록 드롭다운과 상세 검색 팝업처럼 갈래가 있는 화면 흐름을 한곳의 전이 규칙으로 모읍니다.
- **CSS Modules**: 컴포넌트 스타일을 파일 단위로 나누고, 색과 글자는 CSS 변수 토큰만 씁니다.
- **Steiger**: FSD 아래 방향 의존, 슬라이스 격리, 공개 API를 자동으로 검사합니다.

## 강조하고 싶은 기능

- Enter로 검색하고, 공백만 있거나 한글 조합 중이면 요청하지 않습니다.
- 상세 검색은 제목, 저자명, 출판사를 `title`, `person`, `publisher`로 보냅니다.
- 전체 검색을 다시 하면 상세 검색 `target`이 빠집니다.
- 검색 기록은 최대 8개이고, 같은 검색어는 맨 앞으로 옮깁니다.
- 상세보기로 책 소개와 가격을 펼치고, 할인가가 없으면 할인가를 숨깁니다.
- 찜한 책은 검색 결과와 찜 목록에서 같은 상태로 보이고, 새로고침 뒤에도 남습니다.
- 검색 결과와 찜 목록은 바닥까지 스크롤하면 다음 10권이 붙고, 마지막이면 더 요청하지 않습니다.
- 같은 검색 조건은 1분 동안 다시 요청하지 않고, 창을 다시 포커스해도 재요청하지 않습니다.
- 표지 이미지는 지연 로딩하고, 요청이 바뀌면 이전 요청을 취소합니다.
- 상세 검색 팝업은 열리면 검색어 입력으로 포커스가 가고, Escape로 닫으면 상세검색 버튼으로 돌아갑니다.
- 검색 기록은 아래 화살표로 목록에 들어가고, 포커스가 목록 안에 있는 동안 닫히지 않습니다.

## 테스트

단위 테스트는 Vitest와 Testing Library로 돌립니다. 검색, 기록, 상세 검색, 찜, 로딩·에러·빈 결과, 캐시, 키보드 조작을 확인합니다.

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

`npm run dev`는 이전과 같이 Vite 개발 서버 프록시를 씁니다.
