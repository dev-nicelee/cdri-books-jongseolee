/** @vitest-environment node */
import { createServer } from 'node:http'
import { describe, expect, it, vi } from 'vitest'
import { createBookSearchProxyMiddleware } from './book-search-middleware'
import {
  buildKakaoBookSearchUrl,
  handleBookSearchRequest,
  isBookSearchProxyPath,
  pickAllowedBookSearchParams,
  proxyBookSearch,
} from './book-search-proxy'

describe('book search proxy', () => {
  // AC-PROXY-003
  it('허용한 검색 조건만 카카오에 전달한다', () => {
    const params = pickAllowedBookSearchParams(
      new URLSearchParams(
        'query=용기&page=2&size=10&target=person&sort=accuracy&foo=bar&apiKey=secret',
      ),
    )

    expect(params.toString()).toBe(
      'query=%EC%9A%A9%EA%B8%B0&sort=accuracy&page=2&size=10&target=person',
    )
    expect(
      buildKakaoBookSearchUrl(
        new URLSearchParams('query=책&redirect=https://evil.example&token=abc'),
      ),
    ).toBe('https://dapi.kakao.com/v3/search/book?query=%EC%B1%85')
  })

  // AC-PROXY-002
  it('서버의 REST API 키로 카카오에 도서 검색을 요청한다', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      text: async () =>
        JSON.stringify({
          meta: { total_count: 1, pageable_count: 1, is_end: true },
          documents: [],
        }),
    })

    const result = await proxyBookSearch(
      '/api/books?query=용기&page=1&size=10&extra=1',
      'server-only-key',
      fetchMock,
    )

    expect(fetchMock).toHaveBeenCalledWith(
      'https://dapi.kakao.com/v3/search/book?query=%EC%9A%A9%EA%B8%B0&page=1&size=10',
      {
        headers: {
          Authorization: ['KakaoAK', 'server-only-key'].join(' '),
        },
      },
    )
    expect(result.status).toBe(200)
    expect(JSON.parse(result.body).meta.total_count).toBe(1)
  })

  it('로컬 미들웨어는 /api/books와 그 하위 경로만 처리한다', async ({ onTestFinished }) => {
    const fetchMock = vi.fn().mockResolvedValue({
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      text: async () => JSON.stringify({ ok: true }),
    })
    const middleware = createBookSearchProxyMiddleware(
      () => 'server-only-key',
      fetchMock,
    )
    const server = createServer((req, res) => {
      void middleware(req, res, () => {
        res.statusCode = 404
        res.end('missing')
      })
    })

    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', resolve)
    })

    onTestFinished(() => server[Symbol.asyncDispose]())

    const address = server.address()
    if (!address || typeof address === 'string') {
      throw new Error('server address missing')
    }

    const origin = `http://127.0.0.1:${address.port}`
    const response = await fetch(origin + '/api/books?query=책&hack=1')
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })

    const nested = await fetch(origin + '/api/books/next?query=책')
    expect(nested.status).toBe(200)
    const unrelated = await fetch(origin + '/api/bookshelf?query=책')
    expect(unrelated.status).toBe(404)
    expect(await unrelated.text()).toBe('missing')
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock).toHaveBeenCalledWith(
      'https://dapi.kakao.com/v3/search/book?query=%EC%B1%85',
      {
        headers: {
          Authorization: ['KakaoAK', 'server-only-key'].join(' '),
        },
      },
    )
  })

  // AC-CF-002
  it('검색 요청에서 허용하지 않은 조건을 제외하고 카카오 응답을 반환한다', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      text: async () => JSON.stringify({ ok: true }),
    })

    const response = await handleBookSearchRequest(
      new Request('https://cdri-books.example/api/books?query=책&hack=1'),
      'server-only-key',
      fetchMock,
    )

    expect(isBookSearchProxyPath('/api/books')).toBe(true)
    expect(isBookSearchProxyPath('/favorites')).toBe(false)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
    expect(fetchMock).toHaveBeenCalledWith(
      'https://dapi.kakao.com/v3/search/book?query=%EC%B1%85',
      {
        headers: {
          Authorization: ['KakaoAK', 'server-only-key'].join(' '),
        },
      },
    )
  })

  it('GET 이외의 검색 요청은 405로 거절한다', async () => {
    const response = await handleBookSearchRequest(
      new Request('https://cdri-books.example/api/books?query=책', {
        method: 'POST',
      }),
      'server-only-key',
    )

    expect(response.status).toBe(405)
    expect(await response.json()).toEqual({
      message: '허용되지 않은 요청이에요',
    })
  })
})
