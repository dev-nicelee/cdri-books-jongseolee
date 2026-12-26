import { assign, setup } from 'xstate'
import type { BookSearchTarget } from '@/entities/book'
import { DETAIL_SEARCH_OPTIONS } from './target'
import { isMobile, watchViewport } from './viewport'

type DetailEvent =
  | { type: 'DESKTOP' }
  | { type: 'MOBILE' }
  | { type: 'OPEN_MENU' }
  | { type: 'CLOSE_MENU' }
  | { type: 'MOVE'; step: 1 | -1 }
  | { type: 'CHOOSE'; field: BookSearchTarget }
  | { type: 'DRAG_START' }
  | { type: 'DRAG_CANCEL' }
  | { type: 'DRAG_END'; distance: number }

type DetailContext = {
  field: BookSearchTarget
  activeIndex: number | null
}

// 검색 확정과 팝업 닫기는 상위 검색 패널이 맡는다.
export const detailSearchMachine = setup({
  types: { context: {} as DetailContext, events: {} as DetailEvent },
  actors: { watchViewport },
  guards: { isMobile },
}).createMachine({
  initial: 'detect',
  context: { field: 'title', activeIndex: null },
  invoke: { src: 'watchViewport' },
  states: {
    detect: {
      always: [{ guard: 'isMobile', target: 'mobile' }, { target: 'desktop' }],
    },
    desktop: {
      initial: 'editing',
      on: {
        MOBILE: 'mobile',
        MOVE: {
          target: '.selectingField',
          actions: assign({
            activeIndex: ({ context, event }) => {
              // 선택한 조건은 목록에서 제외한다.
              const count = DETAIL_SEARCH_OPTIONS.length - 1
              const start = context.activeIndex ?? (event.step === 1 ? -1 : count)
              return Math.max(0, Math.min(start + event.step, count - 1))
            },
          }),
        },
      },
      states: {
        editing: {
          entry: assign({ activeIndex: null }),
          on: { OPEN_MENU: 'selectingField' },
        },
        selectingField: {
          on: {
            CLOSE_MENU: 'editing',
            CHOOSE: {
              target: 'editing',
              actions: assign({ field: ({ event }) => event.field }),
            },
          },
        },
      },
    },
    mobile: {
      entry: assign({ activeIndex: null }),
      initial: 'editing',
      on: { DESKTOP: 'desktop' },
      states: {
        editing: {
          on: {
            CHOOSE: { actions: assign({ field: ({ event }) => event.field }) },
            DRAG_START: 'dragging',
          },
        },
        dragging: {
          on: {
            DRAG_CANCEL: 'editing',
            DRAG_END: [
              { guard: ({ event }) => event.distance >= 64, target: 'closing' },
              { target: 'editing' },
            ],
          },
        },
        closing: {},
      },
    },
  },
})
