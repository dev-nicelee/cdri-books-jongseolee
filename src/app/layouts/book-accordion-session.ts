import { useCallback, useReducer } from 'react'
import type { BookAccordion } from '@/widgets/book-list'
import { accordionReducer, initialAccordionState } from './book-accordion-reducer'

export type BookAccordionOutletContext = BookAccordion & {
  resetSearchExpandedBooks: () => void
}

// 메뉴를 오가도 레이아웃이 마운트된 동안에는 두 목록의 펼침 상태를 유지한다.
export function useBookAccordionSession(
  onSearch: boolean,
  search: string,
): BookAccordionOutletContext {
  const [state, dispatch] = useReducer(accordionReducer, search, initialAccordionState)
  const list = onSearch ? 'search' : 'favorites'

  // 뒤로가기 등으로 주소가 바뀌면 자식 목록을 그리기 전에 이전 펼침을 정리한다.
  if (onSearch && state.searchKey !== search) {
    dispatch({ type: 'SEARCH_CHANGED', searchKey: search })
  }

  const toggleBookExpanded = useCallback(
    (id: string) => dispatch({ type: 'TOGGLE', list, id }),
    [list],
  )
  const resetSearchExpandedBooks = useCallback(
    () => dispatch({ type: 'RESET_SEARCH' }),
    [],
  )

  return {
    isBookExpanded: (id) => state[list].has(id),
    toggleBookExpanded,
    resetSearchExpandedBooks,
  }
}
