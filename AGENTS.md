# 작업 지침

- 다른 레이어의 코드는 하위 레이어에서만 가져온다. 슬라이스 밖에서는 공개 API(`index.ts`)를 사용한다.
- 제품 코드에서는 `useEffect`를 쓰지 않는다. 사용자 동작은 이벤트 핸들러에서 처리하고 서버 상태는 TanStack Query로 관리한다.
- `KAKAO_REST_API_KEY`는 서버에서만 읽는다. 키 이름에 `VITE_`를 붙이지 않는다.
- `.env`와 `.dev.vars`는 커밋하지 않는다. `.env.example`에는 변수 이름만 적고 값은 비워 둔다.

## 화면을 수정할 때

[Figma 원본](https://www.figma.com/file/BJNLVThe9zQ0emBKxZq1h8/30COS-Books?node-id=0%3A1)의 Style 보드와 레이어에서 색상, 글자 크기, 행간, 간격을 확인한다.
기존 [디자인 토큰](src/app/styles/tokens.css)과 공용 컴포넌트를 먼저 살펴보고, 필요한 스타일만 추가한다.

브라우저 너비를 시안의 프레임에 맞추고 같은 배율로 화면을 캡처한다.
캡처한 화면을 원본 위에 불투명도 50%로 겹쳐 글자와 요소의 위치를 비교한다.
책 제목이나 표지 등 데이터가 달라 생긴 차이는 레이아웃 차이와 구분한다.

## 커밋 전 확인

- 코드를 수정했다면 `npm run typecheck`, `npm run lint`, `npm run lint:boundaries`, `npm test`, `npm run build`를 실행한다.
- 화면을 수정했다면 `npm run test:browser`를 실행하고 키보드 포커스 순서와 모바일 터치 동작을 확인한다.
- `git diff --cached`로 커밋할 파일과 내용을 확인한다. 코드와 로그, PR 본문에 키나 토큰을 남기지 않는다.
