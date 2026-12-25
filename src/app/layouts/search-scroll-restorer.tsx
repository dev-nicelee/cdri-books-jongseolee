import {
  clearPendingSearchScroll,
  getScrollContainer,
  noteSearchScroll,
  peekPendingSearchScroll,
  scrollPageTo,
} from './search-session'

function isSearchContentReady() {
  const state = document
    .querySelector('[data-search-state]')
    ?.getAttribute('data-search-state')

  return state === 'idle' || state === 'empty' || state === 'error' || state === 'results'
}

function restorePendingSearchScroll() {
  const target = peekPendingSearchScroll()
  if (target == null) {
    return true
  }

  if (target > 0 && !isSearchContentReady()) {
    return false
  }

  scrollPageTo(target)
  clearPendingSearchScroll()
  return true
}

export function SearchScrollRestorer() {
  return (
    <span
      hidden
      ref={(node) => {
        if (!node) {
          return
        }

        const scroller = getScrollContainer() ?? window
        const onScroll = () => {
          noteSearchScroll(
            scroller instanceof Window ? window.scrollY : scroller.scrollTop,
          )
        }
        scroller.addEventListener('scroll', onScroll, { passive: true })
        onScroll()

        let observer: MutationObserver | undefined
        let frame = 0

        if (peekPendingSearchScroll() != null && !restorePendingSearchScroll()) {
          observer = new MutationObserver(() => {
            if (restorePendingSearchScroll()) {
              observer?.disconnect()
            }
          })
          observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ['data-search-state'],
          })
          frame = window.requestAnimationFrame(() => {
            restorePendingSearchScroll()
          })
        }

        return () => {
          scroller.removeEventListener('scroll', onScroll)
          observer?.disconnect()
          window.cancelAnimationFrame(frame)
        }
      }}
    />
  )
}
