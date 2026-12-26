import { assign, setup } from 'xstate'

type ScrollEvent =
  | { type: 'SAVE'; href: string; scrollY: number }
  | { type: 'RETURN' }
  | { type: 'CONTENT'; href: string; ready: boolean }
  | { type: 'RESET' }

const initial = { href: '/', scrollY: 0 }

export function createSearchScrollMachine(restore: (scrollY: number) => void) {
  return setup({
    types: { events: {} as ScrollEvent },
  }).createMachine({
    context: initial,
    initial: 'idle',
    on: {
      RESET: { target: '.idle', actions: assign(initial) },
      SAVE: {
        target: '.saved',
        actions: assign(({ event }) => ({
          href: event.href,
          scrollY: Number.isFinite(event.scrollY) ? Math.max(0, event.scrollY) : 0,
        })),
      },
    },
    states: {
      idle: {},
      saved: { on: { RETURN: 'waiting' } },
      waiting: {
        on: {
          CONTENT: [
            // 복원할 검색 주소를 떠났다면 뒤늦게 도착한 결과도 무시한다.
            { guard: ({ context, event }) => context.href !== event.href, target: 'idle' },
            {
              guard: ({ event }) => event.ready,
              target: 'idle',
              actions: ({ context }) => restore(context.scrollY),
            },
          ],
        },
      },
    },
  })
}
