# 작업 지침

- FSD 레이어는 상위에서 하위로만 참조한다. 다른 슬라이스의 코드는 공개 API(`index.ts`)를 통해 가져온다.
- 제품 코드에서는 `useEffect`를 쓰지 않는다. 사용자 동작은 이벤트 핸들러에서 처리하고 서버 상태는 TanStack Query로 관리한다.
- `KAKAO_REST_API_KEY`는 서버에서만 읽는다. `VITE_` 접두사를 붙이거나 브라우저에 노출하지 않는다.
- `.env`와 `.dev.vars` 등 비밀값이 담긴 파일은 커밋하지 않는다. `.env.example`의 값은 비워 둔다.

## 검증

- 코드 변경 후 `npm run typecheck`, `npm run lint`, `npm run lint:boundaries`, `npm test`, `npm run build`를 실행한다.
- UI를 변경하면 `npm run test:browser`로 화면 배치와 키보드·터치 동작을 확인한다.
