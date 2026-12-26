import { useActorRef, useSelector } from '@xstate/react'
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

  function leaveSearch() {
    const scrollY = getScrollContainer()?.scrollTop ?? window.scrollY
    session.send({ type: 'SAVE', href, scrollY })
    scrollPageTo(0)
  }

  function onSearchContent(ready: boolean) {
    if (!session.getSnapshot().matches('waiting')) return
    session.send({ type: 'CONTENT', href, ready })
  }

  return {
    savedHref,
    leaveSearch,
    onSearchContent,
    reset: () => session.send({ type: 'RESET' }),
    returnToSearch: () => session.send({ type: 'RETURN' }),
    scrollToTop: () => scrollPageTo(0),
  }
}
