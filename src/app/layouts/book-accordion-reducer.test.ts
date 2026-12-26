import { describe, expect, it } from 'vitest'
import { accordionReducer, initialAccordionState } from './book-accordion-reducer'

describe('목록별 펼침 상태', () => {
  // AC-ACCR-001/004
  it('같은 책을 독립적으로 토글하고 기존 집합은 그대로 둔다', () => {
    const initial = initialAccordionState('?query=봄')
    const search = accordionReducer(initial, { type: 'TOGGLE', list: 'search', id: '1' })
    const both = accordionReducer(search, { type: 'TOGGLE', list: 'favorites', id: '1' })
    const closed = accordionReducer(both, { type: 'TOGGLE', list: 'search', id: '1' })

    expect(initial.search.size).toBe(0)
    expect(search.favorites.size).toBe(0)
    expect(both.search).toBe(search.search)
    expect(both.search.has('1')).toBe(true)
    expect(closed.search.size).toBe(0)
    expect(closed.favorites).toBe(both.favorites)
    expect(closed.favorites.has('1')).toBe(true)
  })

  // AC-ACCR-002/003
  it('같은 주소로 돌아오면 유지하고 검색 조건을 바꾸면 검색 목록만 접는다', () => {
    const initial = initialAccordionState('?query=봄')
    const search = accordionReducer(initial, { type: 'TOGGLE', list: 'search', id: '1' })
    const both = accordionReducer(search, { type: 'TOGGLE', list: 'favorites', id: '2' })
    expect(accordionReducer(both, { type: 'SEARCH_CHANGED', searchKey: both.searchKey })).toBe(both)

    const searchKey = '?query=봄&target=title'
    const next = accordionReducer(both, { type: 'SEARCH_CHANGED', searchKey })
    expect(next.searchKey).toBe(searchKey)
    expect(next.search.size).toBe(0)
    expect(next.favorites).toBe(both.favorites)
    expect(accordionReducer(both, { type: 'RESET_SEARCH' })).toEqual({
      ...both, search: new Set(),
    })
  })
})
