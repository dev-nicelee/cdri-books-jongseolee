import { describe, expect, it } from 'vitest'
import {
  BOOK_SEARCH_MAX_PAGE,
  BOOK_SEARCH_PAGE_SIZE,
  BOOK_SEARCH_STALE_TIME_MS,
  bookQueryKeys,
  bookSearchInfiniteQueryOptions,
  bookSearchQueryOptions,
  getNextBookSearchPage,
} from './queries'
import type { BookSearchResult } from './types'

function pageResult(
  overrides: Partial<BookSearchResult> = {},
): BookSearchResult {
  return {
    books: [
      {
        id: '1',
        title: '책',
        authors: [],
        publisher: '',
        translators: [],
        contents: '',
        url: '',
        isbn: '1',
        thumbnail: '',
        price: 0,
        salePrice: null,
        datetime: '',
        status: '',
      },
    ],
    totalCount: 25,
    pageableCount: 25,
    isEnd: false,
    ...overrides,
  }
}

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
  it('AC-PAGE-003: stops the next page when is_end is true', () => {
    expect(getNextBookSearchPage(pageResult({ isEnd: true }), 1)).toBeUndefined()
    expect(
      bookSearchInfiniteQueryOptions({ query: '용기' }).getNextPageParam(
        pageResult({ isEnd: true }),
        [pageResult({ isEnd: true })],
        1,
      ),
    ).toBeUndefined()
  })

  it('stops at Kakao max page 50 even if is_end is false', () => {
    expect(
      getNextBookSearchPage(pageResult({ isEnd: false }), BOOK_SEARCH_MAX_PAGE),
    ).toBeUndefined()
    expect(getNextBookSearchPage(pageResult({ isEnd: false }), 1)).toBe(2)
  })

  it('keys infinite search by query and target, and requests size 10', () => {
    const options = bookSearchInfiniteQueryOptions({
      query: '용기',
      target: 'person',
    })

    expect(options.queryKey).toEqual([
      'books',
      'search-infinite',
      { query: '용기', target: 'person' },
    ])
    expect(options.initialPageParam).toBe(1)
    expect(BOOK_SEARCH_PAGE_SIZE).toBe(10)
    expect(options.staleTime).toBe(BOOK_SEARCH_STALE_TIME_MS)
    expect(options.refetchOnWindowFocus).toBe(false)
  })
})
