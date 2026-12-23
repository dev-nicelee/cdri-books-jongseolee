import { describe, expect, it } from 'vitest'
import {
  BOOK_SEARCH_MAX_PAGE,
  BOOK_SEARCH_STALE_TIME_MS,
  bookQueryKeys,
  bookSearchInfiniteQueryOptions,
  bookSearchQueryOptions,
  getNextBookSearchPage,
} from './queries'

describe('bookSearchQueryOptions', () => {
  it('AC-CACHE-001: keys a search by query, page, size, and target', () => {
    expect(
      bookQueryKeys.search({
        query: '용기',
        page: 1,
        size: 10,
        target: 'person',
      }),
    ).toEqual([
      'books',
      'search',
      { query: '용기', page: 1, size: 10, target: 'person' },
    ])
  })

  it('AC-CACHE-002: keeps a fresh search result for one minute and does not refetch on focus', () => {
    const options = bookSearchQueryOptions({ query: '용기', page: 1, size: 10 })

    expect(options.staleTime).toBe(BOOK_SEARCH_STALE_TIME_MS)
    expect(options.staleTime).toBe(60_000)
    expect(options.refetchOnWindowFocus).toBe(false)
  })
})

describe('bookSearchInfiniteQueryOptions', () => {
  it('AC-PAGE-003: stops the next page when meta.is_end is true', () => {
    expect(
      getNextBookSearchPage(
        { books: [], totalCount: 10, pageableCount: 10, isEnd: true },
        1,
      ),
    ).toBeUndefined()
  })

  it('AC-PAGE-003: stops the next page at page 50', () => {
    expect(
      getNextBookSearchPage(
        { books: [], totalCount: 800, pageableCount: 500, isEnd: false },
        BOOK_SEARCH_MAX_PAGE,
      ),
    ).toBeUndefined()
    expect(
      getNextBookSearchPage(
        { books: [], totalCount: 800, pageableCount: 500, isEnd: false },
        49,
      ),
    ).toBe(50)
  })

  it('AC-CACHE-001: keys an infinite search without the page number', () => {
    expect(bookQueryKeys.searchInfinite({ query: '용기', target: 'person' })).toEqual([
      'books',
      'search-infinite',
      { query: '용기', target: 'person' },
    ])
    expect(
      bookSearchInfiniteQueryOptions({ query: '용기' }).staleTime,
    ).toBe(BOOK_SEARCH_STALE_TIME_MS)
  })
})
