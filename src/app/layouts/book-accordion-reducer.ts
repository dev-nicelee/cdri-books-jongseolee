type AccordionState = {
  searchKey: string
  search: ReadonlySet<string>
  favorites: ReadonlySet<string>
}

type AccordionEvent =
  | { type: 'TOGGLE'; list: 'search' | 'favorites'; id: string }
  | { type: 'SEARCH_CHANGED'; searchKey: string }
  | { type: 'RESET_SEARCH' }

export function initialAccordionState(searchKey: string): AccordionState {
  return { searchKey, search: new Set(), favorites: new Set() }
}

export function accordionReducer(
  state: AccordionState,
  event: AccordionEvent,
): AccordionState {
  switch (event.type) {
    case 'TOGGLE': {
      const next = new Set(state[event.list])
      if (!next.delete(event.id)) next.add(event.id)
      return { ...state, [event.list]: next }
    }
    case 'SEARCH_CHANGED':
      return state.searchKey === event.searchKey
        ? state
        : { ...state, searchKey: event.searchKey, search: new Set() }
    case 'RESET_SEARCH':
      // 같은 조건으로 재검색해도 펼친 책은 접는다.
      return state.search.size ? { ...state, search: new Set() } : state
  }
}
