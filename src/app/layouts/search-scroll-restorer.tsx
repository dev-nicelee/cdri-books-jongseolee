import {
  clearPendingSearchScroll,
  noteSearchScroll,
  peekPendingSearchScroll,
  scrollWindowTo,
} from './search-session'

function isSearchContentReady() {
  if (document.body.textContent?.includes('검색 결과를 불러오는 중이에요')) {
    return false
  }

  return Boolean(
    document.querySelector('article') ||
      document.body.textContent?.includes('검색된 결과가 없습니다.') ||
      document.body.textContent?.includes('검색에 실패했어요'),
  )
}

function restorePendingSearchScroll() {
  const target = peekPendingSearchScroll()
  if (target == null) {
    return true
  }

  if (target > 0 && !isSearchContentReady()) {
    return false
  }

  scrollWindowTo(target)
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

        const onScroll = () => {
          noteSearchScroll(window.scrollY)
        }
        window.addEventListener('scroll', onScroll, { passive: true })
        noteSearchScroll(window.scrollY)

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
          })
          frame = window.requestAnimationFrame(() => {
            restorePendingSearchScroll()
          })
        }

        return () => {
          window.removeEventListener('scroll', onScroll)
          observer?.disconnect()
          window.cancelAnimationFrame(frame)
        }
      }}
    />
  )
}
