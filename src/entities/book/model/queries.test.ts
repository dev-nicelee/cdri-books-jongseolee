import { describe, expect, it, vi } from 'vitest'
import { searchBooks } from '../api/search-books'
import {
  BOOK_SEARCH_MAX_PAGE,
  bookSearchInfiniteQueryOptions,
  getNextBookSearchPage,
} from './queries'
import type { BookSearchResult } from './types'

vi.mock('../api/search-books', () => ({ searchBooks: vi.fn() }))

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

describe('bookSearchInfiniteQueryOptions', () => {
  // AC-PAGE-003
  it('마지막 페이지에서는 다음 페이지를 요청하지 않는다', () => {
    const lastPage = pageResult({ isEnd: true })
    expect(
      bookSearchInfiniteQueryOptions({ query: '용기' }).getNextPageParam(
        lastPage,
        [lastPage],
        1,
      ),
    ).toBeUndefined()
  })

  it('마지막 페이지 표시가 없어도 카카오 검색 한도인 50페이지에서 멈춘다', () => {
    expect(
      getNextBookSearchPage(pageResult({ isEnd: false }), BOOK_SEARCH_MAX_PAGE),
    ).toBeUndefined()
    expect(getNextBookSearchPage(pageResult({ isEnd: false }), 1)).toBe(2)
  })

  // AC-CACHE-001
  it('검색어와 검색 대상별로 캐시를 구분한다', () => {
    const options = bookSearchInfiniteQueryOptions({
      query: '용기',
      target: 'person',
    })

    expect(options.queryKey).toEqual([
      'books',
      'search-infinite',
      { query: '용기', target: 'person' },
    ])
  })

  it('첫 페이지부터 10권씩 요청하고 취소 신호를 전달한다', async () => {
    const options = bookSearchInfiniteQueryOptions({ query: '용기', target: 'person' })
    const { signal } = new AbortController()
    await options.queryFn({ pageParam: options.initialPageParam, signal })

    expect(searchBooks).toHaveBeenCalledWith(
      { query: '용기', target: 'person', page: 1, size: 10 },
      signal,
    )
  })

  // AC-CACHE-002
  it('결과를 1분간 최신 상태로 유지하고 창에 포커스가 돌아와도 다시 요청하지 않는다', () => {
    const options = bookSearchInfiniteQueryOptions({ query: '용기' })
    expect(options.staleTime).toBe(60_000)
    expect(options.refetchOnWindowFocus).toBe(false)
  })
})
