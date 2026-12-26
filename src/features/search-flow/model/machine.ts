import { setup } from 'xstate'

type SearchFlowEvent =
  | { type: 'FOCUS' }
  | { type: 'BLUR' }
  | { type: 'OPEN_POPUP' }
  | { type: 'CLOSE_POPUP' }
  | { type: 'SEARCH' }

// 검색 조건은 URL에서 읽는다. 검색을 확정하면 입력 경로와 관계없이 열린 UI를 닫는다.
export const searchFlowMachine = setup({
  types: { events: {} as SearchFlowEvent },
}).createMachine({
  id: 'searchFlow',
  initial: 'idle',
  on: { SEARCH: '.idle' },
  states: {
    idle: {
      on: { FOCUS: 'history', OPEN_POPUP: 'popup' },
    },
    history: {
      on: { BLUR: 'idle', OPEN_POPUP: 'popup' },
    },
    popup: {
      on: { CLOSE_POPUP: 'idle', FOCUS: 'history' },
    },
  },
})
