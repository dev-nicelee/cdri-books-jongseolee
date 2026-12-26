import { useActorRef, useSelector } from '@xstate/react'
import { useRef, type UIEvent } from 'react'
import { createSearchScrollMachine } from '@/features/restore-search-scroll'

function getScrollContainer() {
  return document.getElementById('main-content')
}

function scrollPageTo(scrollY: number) {
  const scroller = getScrollContainer() ?? window
  scroller.scrollTo(0, scrollY)
}

const scrollMachine = createSearchScrollMachine(scrollPageTo)

export function useSearchSession(href: string) {
  const session = useActorRef(scrollMachine)
  const savedHref = useSelector(session, (state) => state.context.href)
  const recent = useRef({ y: 0, at: 0, beforeJump: 0 })

  // 메뉴에 포커스가 옮겨가며 스크롤이 순간적으로 0이 될 때만 직전 좌표를 쓴다.
  // 스크롤마다 머신을 갱신하거나 목록을 다시 렌더링하지 않는다.
  function noteScroll(event: UIEvent<HTMLElement>) {
    const prev = recent.current
    const y = event.currentTarget.scrollTop
    const at = performance.now()
    const jumped = y < 2 && prev.y > 8 && at - prev.at < 250
    recent.current = { y, at, beforeJump: jumped ? prev.y : y }
  }

  function leaveSearch() {
    const y = getScrollContainer()?.scrollTop ?? window.scrollY
    const { at, beforeJump } = recent.current
    const scrollY = y === 0 && performance.now() - at < 300 ? beforeJump : y
    session.send({ type: 'SAVE', href, scrollY })
    recent.current = { y: 0, at: 0, beforeJump: 0 }
    scrollPageTo(0)
  }

  function reset() {
    session.send({ type: 'RESET' })
    recent.current = { y: 0, at: 0, beforeJump: 0 }
  }

  // React가 현재 검색 결과를 DOM에 반영한 시점에만 복원을 시도한다.
  function onSearchContent(node: HTMLElement | null) {
    if (!node || !session.getSnapshot().matches('waiting')) return
    const state = node.dataset.searchState
    const ready = state === 'idle' || state === 'empty' || state === 'error' || state === 'results'
    session.send({ type: 'CONTENT', href, ready })
  }

  return {
    savedHref,
    noteScroll,
    leaveSearch,
    onSearchContent,
    reset,
    returnToSearch: () => session.send({ type: 'RETURN' }),
    scrollToTop: () => scrollPageTo(0),
  }
}
