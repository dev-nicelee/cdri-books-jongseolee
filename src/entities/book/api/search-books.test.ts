import { afterEach, describe, expect, it, vi } from 'vitest'
import { buildBookSearchQuery, searchBooks } from './search-books'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('searchBooks', () => {
  // AC-API-001
  it('sends query, page, size, and target in the request URL', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        meta: { total_count: 1, pageable_count: 1, is_end: true },
        documents: [
          {
            title: '테스트 책',
            contents: '소개',
            url: 'https://example.com/book',
            isbn: '9788996991342',
            datetime: '2014-11-17T00:00:00.000+09:00',
            authors: ['저자'],
            publisher: '출판사',
            translators: [],
            price: 10000,
            sale_price: -1,
            thumbnail: '',
            status: '정상판매',
          },
        ],
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const result = await searchBooks({
      query: '  용기  ',
      page: 2,
      size: 10,
      target: 'person',
    })

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/books?query=%EC%9A%A9%EA%B8%B0&page=2&size=10&target=person',
      undefined,
    )
    expect(result.books).toHaveLength(1)
    expect(result.books[0]?.salePrice).toBeNull()
    expect(result.books[0]?.thumbnail).toBe('')
    expect(result.totalCount).toBe(1)
  })

  it('does not request when the query is blank', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    await expect(searchBooks({ query: '   ' })).resolves.toEqual({
      books: [],
      totalCount: 0,
      pageableCount: 0,
      isEnd: true,
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  // AC-CACHE-003
  it('passes the abort signal to fetch', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        meta: { total_count: 0, pageable_count: 0, is_end: true },
        documents: [],
      }),
    })
    vi.stubGlobal('fetch', fetchMock)
    const controller = new AbortController()

    await searchBooks({ query: '용기' }, controller.signal)

    expect(fetchMock).toHaveBeenCalledWith('/api/books?query=%EC%9A%A9%EA%B8%B0&page=1&size=10', {
      signal: controller.signal,
    })
  })

  it('builds a full-search query without target', () => {
    expect(buildBookSearchQuery({ query: '책' }).toString()).toBe(
      'query=%EC%B1%85&page=1&size=10',
    )
  })

  // AC-BOUND-001
  it('converts a validated Kakao response into books', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          meta: { total_count: 1, pageable_count: 1, is_end: true },
          documents: [
            {
              title: '테스트 책',
              contents: '소개',
              url: 'https://example.com/book',
              isbn: '9788996991342',
              datetime: '2014-11-17T00:00:00.000+09:00',
              authors: ['저자'],
              publisher: '출판사',
              translators: [],
              price: 10000,
              sale_price: 9000,
              thumbnail: 'https://example.com/cover.jpg',
              status: '정상판매',
            },
          ],
        }),
      }),
    )

    const result = await searchBooks({ query: '책' })

    expect(result.books[0]).toMatchObject({
      id: '9788996991342',
      title: '테스트 책',
      salePrice: 9000,
    })
  })

  // AC-BOUND-002
  it('rejects a Kakao response that is missing required fields', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          meta: { total_count: 1 },
          documents: [{ title: '테스트 책' }],
        }),
      }),
    )

    await expect(searchBooks({ query: '책' })).rejects.toThrow(
      '검색 응답을 읽지 못했어요',
    )
  })
})
