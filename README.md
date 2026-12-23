# CDRI Books

카카오 Daum 책 검색 API로 도서를 찾고, 찜한 책을 모아 보는 웹 앱입니다. 이번 커밋은 Vite + React + TypeScript + React Query 초기 설정과 FSD 개발 규칙만 포함합니다. 검색, 찜, 상세 검색 같은 기능 화면은 아직 없습니다.

## 실행 방법 및 환경 설정

Node.js가 필요합니다.

```bash
npm install
cp .env.example .env
npm run dev
```

`.env`에는 카카오 REST API 키를 넣습니다. `.env`는 커밋하지 않습니다.

```bash
# .env.example
VITE_KAKAO_REST_API_KEY=
```

API 키를 브라우저에서 직접 쓸지, 프록시로 숨길지는 아직 정하지 않았습니다.

자주 쓰는 명령:

```bash
npm run typecheck
npm run lint
npm run lint:boundaries
npm run build
```

## 폴더 구조 및 주요 코드 설명

FSD v2.1을 따릅니다. 지금은 `app`, `pages`, `shared`만 있습니다. `features`와 `entities`는 해당 기능을 만들 때 추가합니다. 빈 레이어 폴더는 미리 만들지 않습니다.

```
src/
├─ app/                 # 앱 시작, QueryClient, 공통 레이아웃
│  ├─ providers/        # QueryClientProvider
│  ├─ layouts/          # 헤더(CERTICOS BOOKS + 내비게이션)
│  ├─ styles/           # 전역 스타일
│  ├─ app.tsx
│  └─ main.tsx
├─ pages/               # 라우트 화면. 기능 작업에서 슬라이스를 만듦
└─ shared/              # 도메인과 상관없는 공용 코드. 기능 작업에서 채움
```

경로 별칭은 `@/*` → `./src/*` 입니다.

공식 FSD 스킬은 `.agents/skills/feature-sliced-design`에 있습니다. 스킬과 `AGENTS.md`가 다르면 `AGENTS.md`를 따릅니다.

FSD 경계는 Steiger로 검사합니다. `fsd/forbidden-imports`, `fsd/no-public-api-sidestep`, `fsd/public-api`만 error입니다.

### 구조 결정

- `widgets` 레이어는 쓰지 않습니다. 화면이 도서 검색과 내가 찜한 책 두 개뿐이고, FSD v2.1은 처음엔 단순하게 두라고 하기 때문입니다.
- 헤더는 `app`의 공통 레이아웃에 둡니다.
- 도서 목록 컨테이너는 그 목록을 쓰는 `pages` 안에 둡니다.
- 목록 아이템(도서 행)은 검색 화면과 찜 화면이 같은 도서 행을 실제로 같이 쓸 때 `entities/book`으로 분리합니다.
- 도서 행의 하트는 `features/toggle-favorite`입니다. 도서 행은 하트 자리를 슬롯으로 받고, 페이지가 찜 토글을 끼워 넣습니다.
- 목록 안에 검색 필터가 붙으면 필터는 `features`로 두고 페이지가 연결합니다. 필터와 목록을 묶은 덩어리를 여러 페이지가 그대로 재사용할 때만 `widgets`를 다시 검토합니다.

## 라이브러리 선택 이유

- **Vite + React + TypeScript**: 과제 필수 스택이고, SPA에 필요한 설정이 적습니다.
- **TanStack Query v5**: 검색 결과 같은 서버 상태를 캐시, 로딩, 에러와 함께 다루기 위해 씁니다.
- **Steiger**: FSD 아래 방향 의존, 슬라이스 격리, 공개 API를 자동으로 검사합니다.

목록을 이어서 보는 방식과 상태머신 라이브러리는 아직 정하지 않아 넣지 않았습니다.

## 강조하고 싶은 기능

기능 화면은 이후 작업에서 구현합니다. 지금은 앱이 React Query와 공통 레이아웃으로 뜨는 초기 설정입니다.
