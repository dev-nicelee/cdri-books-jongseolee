# CDRI Books

[도서 검색](https://jongseolee.cdri-books.workers.dev/) · [저자명으로 한강 검색](https://jongseolee.cdri-books.workers.dev/?query=한강&target=person) · [내가 찜한 책](https://jongseolee.cdri-books.workers.dev/favorites)

## 프로젝트 개요

카카오의 [Daum 책 검색 API](https://developers.kakao.com/docs/latest/ko/daum-search/dev-guide#search-book)로 책을 찾고, 관심 있는 책을 찜 목록에 저장하는 웹 앱입니다.

- **도서 검색**에서 검색어를 입력하고 Enter를 누릅니다.
- **상세검색**에서는 제목, 저자명, 출판사 중 하나로 검색 범위를 좁힙니다.
- **상세보기**에서 책 소개와 가격을 확인하고 구매 페이지를 새 탭에서 엽니다.
- 표지의 하트를 누르면 **내가 찜한 책**에 추가되고, 다시 누르면 목록에서 빠집니다.

## 실행 방법 및 환경 설정

Node.js와 npm이 필요합니다. Node.js 22를 사용한다면 22.22.2 이상, 24를 사용한다면 24.15.0 이상을 설치하세요.

1. 저장소를 복제하고 의존성을 설치합니다.

   ```bash
   git clone https://github.com/dev-nicelee/cdri-books-jongseolee.git
   cd cdri-books-jongseolee
   npm ci
   ```

2. 루트에 `.env`를 준비합니다.
   - 전달받은 `.env`가 있으면 그대로 사용합니다.
   - 없으면 `cp -n .env.example .env`를 실행하고 `KAKAO_REST_API_KEY`에 카카오 REST API 키를 입력합니다.
3. `npm run dev`를 실행합니다.
4. 터미널에 표시된 주소를 엽니다. 기본 주소는 [http://localhost:5173](http://localhost:5173)입니다.

> **로컬에서 실제 도서를 검색하려면 카카오 REST API 키가 필요합니다.** 키 없이도 첫 화면을 열고 자동 테스트를 실행할 수 있습니다.
>
> 브라우저는 `/api/books`로 검색 조건만 보냅니다. 개발 서버와 운영 Worker는 [같은 프록시](server/book-search-proxy.ts)를 거쳐 카카오에 요청할 때만 키를 사용합니다.
> 키 이름에 `VITE_`를 붙이거나 `.env`를 커밋하지 마세요.

<details>
<summary>테스트 및 빌드 명령어</summary>

| 목적 | 명령어 |
| --- | --- |
| 타입 검사 | `npm run typecheck` |
| Oxlint · Steiger 검사 | `npm run lint` · `npm run lint:boundaries` |
| 단위·통합 테스트(Vitest) | `npm test` |
| 프로덕션 빌드 | `npm run build` |
| Chromium 설치(최초 1회) | `npx playwright install chromium` |
| 브라우저 테스트(Playwright) | `npm run test:browser` |
| 상세검색 팝업 또는 모바일만 검사 | `npm run test:popup` · `npm run test:mobile` |
| Vite 빌드 미리보기 | `npm run preview` |
| 로컬 Worker에서 빌드와 미리보기 | `npm run preview:cf` |

[GitHub Actions](.github/workflows/ci.yml)는 PR과 `main` 푸시마다 Node.js 22에서 타입 검사, 린트, Vitest 테스트와 프로덕션 빌드를 실행합니다.
빌드한 앱은 Playwright로 Chromium에서 열어 [화면 배치와 스크롤 복원](e2e/layout.mjs), [상세검색 팝업](e2e/detail-search-popup.mjs), [모바일 터치 동작](e2e/mobile-search.mjs)을 확인합니다.

</details>

<details>
<summary>Cloudflare 배포와 직전 버전의 정적 파일 보관</summary>

[Worker 설정](wrangler.jsonc)에서 배포 대상(`cdri-books`)과 정적 파일 경로(`dist`)를 확인합니다.
제출용 주소의 `jongseolee` Worker는 서비스 바인딩으로 `cdri-books`에 요청을 전달합니다. 앱을 업데이트할 때는 `cdri-books`만 배포하면 됩니다.

제출용 주소와 기존 주소는 도메인이 달라 브라우저가 검색 기록과 찜 목록을 각각 따로 저장합니다.

1. `npx wrangler login`으로 로그인합니다.
2. 키를 처음 등록하거나 바꿀 때는 `npx wrangler secret put KAKAO_REST_API_KEY`를 실행합니다.
3. 새 빌드만 배포할 때는 `npm run deploy`를 실행합니다.

**기존 탭도 지원하려면** 직전 배포본의 `dist`를 `../previous-dist`에 보관합니다.
3단계에서 아래 명령으로 이전 버전의 모듈을 함께 올립니다.

```bash
npm run build &&
  rsync -a --ignore-existing ../previous-dist/static/ dist/static/ &&
  npx wrangler deploy
```

- 이전 배포본에서는 `static/`만 복사하고 새 `index.html`을 유지합니다.
- 파일을 합친 뒤 `npm run deploy`를 실행하면 재빌드 과정에서 복사한 파일이 사라집니다.
- 배포 후 기존 탭에서 찜 화면을 열고 새 탭에서 `/`와 `/favorites`를 새로고침합니다.
- 흰 화면이 뜨면 `/static/`의 JavaScript 응답에 올바른 `Content-Type`이 있는지 확인합니다.

</details>

## 폴더 구조 및 주요 코드 설명

FSD v2.1에 따라 페이지 구성과 공통 UI, 도서 데이터를 분리했습니다. `@/`는 `src/`를 가리킵니다.

| 경로 | 역할 |
| --- | --- |
| [src/app](src/app) | 라우팅, 공통 헤더, 스크롤 복원, 디자인 토큰 |
| [src/pages](src/pages) | 검색과 찜 화면 구성, 다음 10권 불러오기 |
| [src/widgets](src/widgets) | 검색 패널과 두 화면이 공유하는 도서 목록 |
| [src/features](src/features) | 상세검색, 최근 검색어 관리, 찜 전환, 목록 끝 감지 |
| [src/entities/book](src/entities/book) | API 응답 검증, 도서 정보 변환, 찜 저장, 도서 행 |
| [src/shared](src/shared) | HTTP 요청, 가격 표시, Button, ResultCount, 빈 화면과 오류 안내 |
| [server](server) · [worker](worker) | 카카오 API 프록시와 Cloudflare Worker 진입점 |
| [e2e](e2e) | 브라우저에서 화면 배치와 키보드·터치 동작 확인 |

### 검색 조건이 결과 목록에 반영되는 과정

1. [BookSearchPanel](src/widgets/book-search-panel/ui/book-search-panel.tsx)이 검색어와 검색 대상을 전달합니다.
2. [BookSearchPage](src/pages/book-search/ui/book-search-page.tsx)가 펼친 책을 접고 URL을 갱신합니다.
3. [useBookSearchResults](src/pages/book-search/model/use-book-search-results.ts)가 조건에 맞는 책을 10권씩 요청합니다.
4. [BookList](src/widgets/book-list/ui/book-list.tsx)가 도서 행에 찜 버튼을 넣습니다. [찜 화면](src/pages/favorites/ui/favorites-page.tsx)도 이 목록을 씁니다.

예를 들어 저자명으로 ‘한강’을 검색하면 주소에 `target=person`이 붙습니다. 이때 기본 검색창에서 다시 검색하거나 최근 검색어를 선택하면 `target`이 빠지고 일반 검색으로 돌아갑니다.

목록 끝에 닿으면 **10권씩** 더 보여 줍니다.

- 검색 화면에서는 서버에 다음 페이지를 요청합니다. 카카오가 반환한 전체 검색 건수가 500건을 넘어도 [최대 50페이지(500권)](src/entities/book/model/queries.ts)까지만 불러옵니다.
- 찜 화면에서는 서버에 요청하지 않고 `localStorage`에 저장한 목록을 사용합니다.

## 라이브러리 선택 이유

| 기술 | 선택한 이유 |
| --- | --- |
| React 19 · TypeScript | 검색 결과와 찜 목록에서 도서 행을 재사용하고, 두 화면이 같은 `Book` 타입을 따르는지 컴파일할 때 확인합니다. |
| Vite | 개발 서버와 빌드 미리보기에서 같은 검색 프록시를 쓸 수 있습니다. |
| React Router v7 | 검색어와 검색 대상을 URL에 담아 새로고침 후에도 검색 조건을 유지합니다. |
| TanStack Query v5 (React Query) | 검색어와 검색 대상을 캐시 키에 넣어 일반 검색과 저자명 검색 결과를 구분합니다. `useInfiniteQuery`로 다음 페이지를 불러옵니다. |
| XState v5 | 검색창의 상태를 [하나의 상태 머신](src/features/search-flow/model/machine.ts)으로 관리해 최근 검색어 목록과 상세검색 팝업이 동시에 열리지 않도록 합니다. |
| Tailwind CSS v4 | Figma의 색상·글자 크기·간격을 [디자인 토큰](src/app/styles/tokens.css)으로 공유합니다. |
| Tailwind Variants · tailwind-merge | 버튼 스타일을 [공통 규칙](src/shared/lib/tv.ts)으로 조합해 글자 크기와 색상이 서로 덮어쓰지 않습니다. |
| Oxlint · Steiger | 제품 코드의 `useEffect` 사용과 FSD 의존 규칙 위반을 PR에서 잡아냅니다. |
| Vitest · Testing Library · Playwright | 검색과 찜 동작은 컴포넌트에서, 화면 배치와 터치 동작은 실제 브라우저에서 검증합니다. |

## 강조하고 싶은 기능

### 검색 화면 복원

같은 탭에서 **내가 찜한 책**을 열었다가 상단의 **도서 검색**을 누르면 이전 검색 조건과 펼쳐 둔 책을 유지합니다.
[검색 세션](src/app/layouts/search-session.ts)은 찜 목록으로 이동할 때 스크롤 위치를 저장하고, [검색 화면이 준비되면 한 번만 복원합니다](src/features/restore-search-scroll/model/machine.ts).
새로고침하면 URL에 담긴 검색 조건은 남지만 앱에서 스크롤 위치와 책의 펼침 상태를 복원하지 않습니다.

### 검색 기록과 찜 목록

- 최근 검색어는 최대 **8개**까지 저장하고 같은 단어를 다시 검색하면 맨 앞으로 옮깁니다.
- 찜할 때 책 정보도 함께 저장합니다. 저장에 실패하면 기존 찜 목록을 유지합니다.
- [최근 검색어](src/features/manage-search-history/model/use-search-history.ts)는 저장에 실패해도 현재 화면에 표시합니다. 검색 화면을 다시 열면 마지막으로 저장에 성공한 목록을 불러옵니다.

### 모바일과 키보드

- 화면 너비가 **768px 미만**이면 상세검색이 바텀시트로 열립니다.
- 시트 손잡이를 아래로 64px 이상 당기면 닫히고 짧게 당기면 제자리로 돌아갑니다.
- 화면을 넓혀 팝업으로 전환해도 입력하던 검색어와 선택한 조건은 그대로 유지됩니다.
- 기본 검색창에서 한글을 조합하는 동안에는 Enter를 눌러도 검색을 실행하지 않습니다.
- 검색창에서 아래쪽 방향키를 누르면 가장 최근에 검색한 단어로 이동합니다.
- 데스크톱 상세검색에서 방향키로 조건을 고르고 Enter로 확정합니다. 조건 목록이 열려 있으면 Escape로 목록을 닫고, 한 번 더 누르면 팝업이 닫히면서 상세검색 버튼으로 포커스가 돌아갑니다.

### 성능과 오류 처리

- 검색 조건이 바뀌면 `AbortSignal`로 **이전 요청을 취소**합니다.
- 검색 결과는 1분간 최신으로 간주하고 사용하지 않는 캐시는 5분 뒤 정리합니다.
- `React.memo`를 적용해 검색 결과에서 **찜 상태가 바뀐 행만** 다시 그립니다.
- 두 화면의 코드는 `React.lazy`로 나누고 표지는 화면에 가까워질 때 불러옵니다.
- 다음 페이지를 불러오지 못해도 목록은 남습니다. **다시 시도**를 누르면 실패한 페이지만 요청합니다.
