import { describe, expect, it } from 'vitest'
import { BOOK_SEARCH_STALE_TIME_MS, bookQueryKeys, bookSearchQueryOptions } from './queries'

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
