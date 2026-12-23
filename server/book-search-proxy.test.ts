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
  it('AC-PROXY-003: forwards only allowed search params', () => {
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

  it('AC-PROXY-002: proxies a search request to Kakao with the server key', async () => {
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

  it('serves /api/books through the local middleware', async () => {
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

    const address = server.address()
    if (!address || typeof address === 'string') {
      throw new Error('server address missing')
    }

    const response = await fetch(
      `http://127.0.0.1:${address.port}/api/books?query=책&hack=1`,
    )
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body).toEqual({ ok: true })
    expect(fetchMock).toHaveBeenCalledWith(
      'https://dapi.kakao.com/v3/search/book?query=%EC%B1%85',
      {
        headers: {
          Authorization: ['KakaoAK', 'server-only-key'].join(' '),
        },
      },
    )

    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error)
          return
        }
        resolve()
      })
    })
  })

  it('AC-CF-002: Worker request handler reuses the same Kakao proxy', async () => {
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

  it('rejects non-GET /api/books requests', async () => {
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
