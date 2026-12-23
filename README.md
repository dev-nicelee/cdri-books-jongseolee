# CDRI Books

카카오 Daum 책 검색 API로 도서를 찾고, 찜한 책을 모아 보는 웹 앱입니다.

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

프론트는 같은 출처의 `/api/books`로만 요청합니다. 개발 서버와 preview 서버가 허용한 파라미터만 카카오로 넘기고, `Authorization: KakaoAK` 헤더는 서버 쪽에서 붙입니다. 이 저장소에서는 배포하지 않습니다.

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
│  └─ toggle-favorite/          # 찜 하트
├─ entities/
│  ├─ book/                     # 검색 API, Book 정규화, 도서 행·아코디언
│  └─ favorite/                 # 찜 스냅샷 저장
└─ shared/
   ├─ api/                      # fetch 래퍼
   ├─ config/                   # /api/books 경로
   └─ ui/                       # Button, EmptyState, ErrorState
server/                         # Vite 개발·preview 프록시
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
- 목록 이어보기는 아직 정하지 않아 첫 10권만 보여 줍니다.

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
