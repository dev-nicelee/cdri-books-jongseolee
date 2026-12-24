import { useCallback, useState } from 'react'

export type BookAccordionOutletContext = {
  isBookExpanded: (bookId: string) => boolean
  toggleBookExpanded: (bookId: string) => void
  resetSearchExpandedBooks: () => void
}

function toggleId(prev: Set<string>, bookId: string) {
  const next = new Set(prev)
  if (next.has(bookId)) {
    next.delete(bookId)
  } else {
    next.add(bookId)
  }
  return next
}

// 페이지가 메뉴 전환으로 언마운트돼도 같은 탭에서는 화면별 열림 목록을 유지한다.
export function useBookAccordionSession(
  onSearch: boolean,
  search: string,
): BookAccordionOutletContext {
  const [searchExpandedIds, setSearchExpandedIds] = useState(
    () => new Set<string>(),
  )
  const [favoritesExpandedIds, setFavoritesExpandedIds] = useState(
    () => new Set<string>(),
  )
  const [trackedSearch, setTrackedSearch] = useState(search)

  const searchConditionChanged = onSearch && trackedSearch !== search
  if (searchConditionChanged) {
    setTrackedSearch(search)
    setSearchExpandedIds(new Set())
  }

  const expandedIds = onSearch
    ? searchConditionChanged
      ? new Set<string>()
      : searchExpandedIds
    : favoritesExpandedIds

  const toggleBookExpanded = useCallback(
    (bookId: string) => {
      if (onSearch) {
        setSearchExpandedIds((prev) => toggleId(prev, bookId))
      } else {
        setFavoritesExpandedIds((prev) => toggleId(prev, bookId))
      }
    },
    [onSearch],
  )
  const resetSearchExpandedBooks = useCallback(() => {
    setSearchExpandedIds(new Set())
  }, [])

  return {
    isBookExpanded: (bookId) => expandedIds.has(bookId),
    toggleBookExpanded,
    resetSearchExpandedBooks,
  }
}
