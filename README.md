# CDRI Books

## 프로젝트 개요

[도서 검색 열기](https://cdri-books.cdri-books.workers.dev/) · [내가 찜한 책](https://cdri-books.cdri-books.workers.dev/favorites)

카카오의 Daum 책 검색 API로 책을 찾고 관심 있는 책을 찜해 두는 웹 앱입니다. 검색어를 입력하고 Enter를 누르면 전체 도서를 검색합니다. 제목, 저자명, 출판사 중 한 가지로 범위를 좁히려면 **상세검색**을 여세요.

검색 결과와 찜 목록은 10권씩 보여 줍니다. 아래로 스크롤하면 다음 10권이 이어집니다. **상세보기**를 열면 책 소개와 가격을 확인할 수 있습니다. 할인가가 없으면 원가만 표시합니다. **구매하기**를 누르면 카카오가 제공한 도서 페이지가 새 탭에서 열립니다.

## 실행 방법 및 환경 설정

Node.js 22를 쓴다면 22.22.2 이상, Node.js 24를 쓴다면 24.15.0 이상을 설치하세요. 테스트에 쓰는 `jsdom`의 최소 요구 버전입니다. CI는 Node.js 22에서 실행합니다.

저장소 루트에서 의존성을 설치합니다. 이미 `.env`가 있다면 복사 단계는 건너뜁니다.

```bash
npm ci
cp -n .env.example .env
```

책을 검색하려면 개발 서버를 시작하기 전에 `.env`의 `KAKAO_REST_API_KEY`에 카카오 REST API 키를 입력하세요. 키 없이도 첫 화면을 열고 자동 테스트를 실행할 수 있습니다.

```dotenv
KAKAO_REST_API_KEY=
```

```bash
npm run dev
```

터미널에 표시된 주소로 접속합니다. 기본 주소는 [http://localhost:5173](http://localhost:5173)입니다. 실행 중에 키를 바꿨다면 서버를 다시 시작하세요.

브라우저는 같은 출처의 `/api/books`로 검색을 요청합니다. Vite 개발·미리보기 서버와 Cloudflare Worker가 같은 프록시를 사용합니다. 프록시는 허용한 검색 조건만 카카오에 전달하고 서버에서 인증 헤더를 붙입니다. 키 이름에 `VITE_`를 붙이거나 `.env`를 커밋하지 마세요.

### 테스트와 빌드

```bash
npm run typecheck
npm run lint
npm run lint:boundaries
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

`npm test`는 Vitest로 실행합니다. `npm run test:browser`는 앱을 빌드한 뒤 Chromium에서 화면 배치와 키보드·터치 동작을 검사합니다. 상세검색 팝업만 확인할 때는 `npm run test:popup`, 모바일 화면만 확인할 때는 `npm run test:mobile`을 사용하세요. [GitHub Actions](.github/workflows/ci.yml)도 PR과 `main` 푸시마다 같은 검사를 실행합니다.

빌드 결과를 Vite로 확인하려면 `npm run preview`를 실행합니다. `npm run preview:cf`는 새로 빌드한 뒤 로컬에서 Worker와 정적 파일을 함께 실행합니다.

<details>
<summary>Cloudflare 배포와 직전 정적 파일 보관 방법</summary>

[설정 파일](wrangler.jsonc)에 지정한 Worker는 `cdri-books`입니다. `/api/*`는 Worker가 먼저 처리하고 정적 파일은 `dist`에서 제공합니다. `/favorites`를 직접 열거나 새로고침하면 `index.html`을 받아 클라이언트 라우터가 찜 화면을 엽니다.

처음 배포하는 환경에서는 Wrangler에 로그인하고 카카오 키를 Worker의 비밀값으로 등록합니다. 이미 등록한 키는 바꿀 때만 다시 입력하세요.

```bash
npx wrangler login
npx wrangler secret put KAKAO_REST_API_KEY
```

`npm run deploy`는 새로 빌드한 파일을 배포합니다. **기존 탭에서 아직 열지 않은 화면까지 지원하려면** 직전 배포본의 `dist/static`을 보관했다가 새 빌드에 합쳐야 합니다. 직전 배포본의 `dist` 폴더를 저장소 밖에 `../previous-dist`라는 이름으로 보관했다면 아래처럼 `rsync`로 새 빌드에 없는 파일만 복사하세요.

```bash
npm run build &&
  rsync -a --ignore-existing ../previous-dist/static/ dist/static/ &&
  npx wrangler deploy
```

이때 이전 `index.html`은 복사하지 않습니다. 파일을 합친 뒤 `npm run deploy`를 실행하면 다시 빌드하면서 복사한 파일이 사라집니다. 배포 후에는 기존 탭에서 찜 화면을 열고 새 탭에서 `/`와 `/favorites`를 각각 새로고침해 보세요. 흰 화면이 뜨면 `/static/` 아래의 모듈이 JavaScript용 `Content-Type`으로 응답하는지도 확인합니다.

</details>

## 폴더 구조 및 주요 코드 설명

FSD v2.1을 따릅니다. `@/`는 `src/`를 가리킵니다. 검색 한 번에 어떤 코드가 실행되는지 순서대로 살펴보면 다음과 같습니다.

1. [BookSearchPanel](src/widgets/book-search-panel/ui/book-search-panel.tsx)이 입력한 검색어나 최근 검색어를 받아 검색 조건을 만듭니다. 상세검색이면 검색 대상도 함께 전달합니다.
2. [BookSearchPage](src/pages/book-search/ui/book-search-page.tsx)가 펼친 책을 접고 URL에 검색 조건을 반영합니다. [useBookSearchResults](src/pages/book-search/model/use-book-search-results.ts)가 이 조건으로 결과를 조회하고 첫 요청과 추가 요청의 로딩·오류 상태를 구분합니다.
3. [BookList](src/widgets/book-list/ui/book-list.tsx)가 각 도서 행에 찜 버튼을 넣습니다. [내가 찜한 책](src/pages/favorites/ui/favorites-page.tsx)도 이 목록을 씁니다. 검색 화면은 다음 페이지를 요청하고 찜 화면은 저장한 책을 더 보여 줍니다. 이 차이 때문에 다음 10권을 불러오는 코드는 각 페이지에 두었습니다.

| 경로 | 역할 |
| --- | --- |
| [src/app](src/app) | 라우터, 공통 헤더, 검색 화면 복원, QueryClient, 디자인 토큰 |
| [src/pages](src/pages) | 도서 검색(`/`)과 내가 찜한 책(`/favorites`)의 데이터와 화면 구성 |
| [src/widgets](src/widgets) | 검색 패널과 두 화면이 공유하는 도서 목록 |
| [src/features](src/features) | 검색 조건과 기록, 상세검색, 찜 전환, 목록 끝 감지 |
| [src/entities/book](src/entities/book) | 검색 응답 검증, 도서 정보 변환, 찜 저장, 표지와 도서 행 |
| [src/shared](src/shared) | HTTP 요청, 가격 표시, Button, EmptyState, ErrorState, ResultCount |
| [server](server) · [worker](worker) | 카카오 검색 프록시와 Cloudflare Worker 진입점 |
| [e2e](e2e) | 실제 브라우저에서 화면 크기별 배치와 상호작용 검증 |

## 라이브러리 선택 이유

- React 19와 TypeScript로 화면을 만들고 Vite로 빌드합니다. 카카오에서 받은 책 정보와 브라우저에 저장한 찜 목록은 읽을 때 검증합니다. 화면에서는 `Book` 타입으로 다룹니다.
- React Router v7로 검색어(`query`)와 상세검색 대상(`target`)을 URL에 남깁니다. 예를 들어 [저자명으로 한강 검색](https://cdri-books.cdri-books.workers.dev/?query=한강&target=person) 링크를 열거나 새로고침하면 같은 조건으로 검색합니다.
- TanStack Query v5가 검색 조건별로 응답을 캐시합니다. `useInfiniteQuery`로 페이지를 이어 붙이고 이전 요청을 취소할 수 있게 `AbortSignal`을 전달합니다.
- XState v5로 [검색 흐름](src/features/search-flow/model/machine.ts)을 정의했습니다. 최근 검색어를 보다가 상세검색을 열면 기록 목록이 닫힙니다. 두 창의 열림 여부를 따로 관리할 때 생기는 상태 충돌을 막습니다.
- Tailwind CSS v4의 [디자인 토큰](src/app/styles/tokens.css)으로 Figma의 색상과 글자 크기, 간격을 공유합니다. Tailwind Variants로 버튼의 크기와 모양을 조합합니다. [tailwind-merge 설정](src/shared/lib/tv.ts)에서 글자 크기와 색상을 구분해 한쪽 스타일이 사라지지 않게 했습니다.
- Oxlint는 제품 코드에서 금지한 `useEffect` 사용을 검사하고 Steiger는 FSD 의존 방향과 공개 API를 검사합니다. Vitest와 Testing Library로 동작을 검증하고 Playwright로 글자와 버튼이 실제로 어떻게 배치되는지 확인합니다.

이렇게 검색 조건과 서버 응답, 화면 전환을 나눠 관리하므로 별도 전역 저장소를 두지 않았습니다.

## 강조하고 싶은 기능

### 검색을 이어 가는 방법

- 한글을 조합하는 중에 Enter를 눌러도 검색이 두 번 실행되지 않습니다. 두 검색창에 `autoComplete="off"`를 지정해 브라우저의 자동 완성 목록이 입력란을 가리지 않도록 했습니다.
- 상세검색 후 일반 검색을 하거나 최근 검색어를 선택하면 제목·저자명·출판사 조건을 해제합니다.
- 최근 검색어는 8개까지 저장합니다. 같은 검색어를 다시 쓰면 맨 앞으로 옮깁니다. 검색창에서 아래쪽 방향키를 누르면 기록 목록으로 이동합니다.
- 상단 메뉴로 찜 목록을 보고 도서 검색으로 돌아오면 검색 조건과 스크롤 위치, 펼쳐 둔 책이 복원됩니다. 로고를 누르면 초기 검색 화면으로 돌아갑니다.
- 검색 기록과 찜 목록은 같은 브라우저의 `localStorage`에 남습니다. 찜할 때 책 정보도 함께 저장하므로 목록을 열 때 다시 검색할 필요가 없습니다. 저장 공간이 부족하거나 저장이 차단되면 기존 찜 상태를 유지합니다.

### 모바일과 키보드

화면 너비가 **768px 미만**이면 검색창과 상세검색 버튼이 한 줄에 놓이고 상세검색은 바텀시트로 열립니다. 손잡이를 아래로 64px 이상 끌었다 놓으면 시트가 닫힙니다. 짧게 당기면 제자리로 돌아갑니다. 화면이 넓어져 팝업으로 바뀌어도 선택한 조건과 입력 중인 검색어는 유지됩니다.

키보드로는 본문 건너뛰기 링크를 이용할 수 있습니다. 상세검색 팝업 안에서 Tab으로 이동하고 Escape로 닫으면 상세검색 버튼으로 포커스가 돌아갑니다. 조건 목록이 열려 있다면 Escape로 목록부터 닫습니다. 표지 위 하트는 44×44px 영역에서 누를 수 있습니다.

### 긴 목록과 느린 응답

- 두 페이지의 코드를 `React.lazy`와 `Suspense`로 나눠 필요한 시점에 불러옵니다. 표지는 크기를 미리 지정하고 화면에 가까워질 때 불러옵니다.
- 한 번의 검색으로 최대 50페이지(500권)까지 불러옵니다. 펼치면 높이가 바뀌는 행과 스크롤 복원을 고려해 목록 가상화는 도입하지 않았습니다. 대신 `React.memo`를 적용하고 책 한 권을 찜할 때 다른 행까지 다시 그리지 않는지 테스트합니다.
- 검색 결과는 1분 동안 최신으로 간주하고 사용하지 않는 캐시는 5분 뒤에 정리합니다. 다른 창을 보다가 돌아와도 자동으로 다시 검색하지 않습니다.
- 다음 페이지를 불러오지 못해도 이미 읽은 목록은 그대로 남습니다. 목록 아래의 **다시 시도**를 누르면 실패한 페이지부터 이어서 불러옵니다.
