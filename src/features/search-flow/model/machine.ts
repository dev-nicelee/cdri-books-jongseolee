import { assign, setup } from 'xstate'

export type SearchMode = 'none' | 'full' | 'detail'

type SearchFlowContext = {
  searchMode: SearchMode
}

type SearchFlowEvent =
  | { type: 'FOCUS' }
  | { type: 'BLUR' }
  | { type: 'OPEN_POPUP' }
  | { type: 'CLOSE_POPUP' }
  | { type: 'DETAIL_SEARCH' }
  | { type: 'FULL_SEARCH' }

export const searchFlowMachine = setup({
  types: {
    context: {} as SearchFlowContext,
    events: {} as SearchFlowEvent,
  },
}).createMachine({
  id: 'searchFlow',
  initial: 'idle',
  context: {
    searchMode: 'none',
  },
  states: {
    idle: {
      on: {
        FOCUS: 'history',
        OPEN_POPUP: 'popup',
        FULL_SEARCH: {
          actions: assign({ searchMode: 'full' }),
        },
        DETAIL_SEARCH: {
          actions: assign({ searchMode: 'detail' }),
        },
      },
    },
    history: {
      on: {
        BLUR: 'idle',
        OPEN_POPUP: 'popup',
        FULL_SEARCH: {
          target: 'idle',
          actions: assign({ searchMode: 'full' }),
        },
        DETAIL_SEARCH: {
          target: 'idle',
          actions: assign({ searchMode: 'detail' }),
        },
      },
    },
    popup: {
      on: {
        CLOSE_POPUP: 'idle',
        DETAIL_SEARCH: {
          target: 'idle',
          actions: assign({ searchMode: 'detail' }),
        },
        FULL_SEARCH: {
          target: 'idle',
          actions: assign({ searchMode: 'full' }),
        },
        FOCUS: 'history',
      },
    },
  },
})
