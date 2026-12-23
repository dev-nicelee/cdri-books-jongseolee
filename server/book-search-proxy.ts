import type { IncomingMessage, ServerResponse } from 'node:http'

export const KAKAO_BOOK_SEARCH_URL = 'https://dapi.kakao.com/v3/search/book'
export const BOOK_SEARCH_PROXY_PATH = '/api/books'
export const ALLOWED_BOOK_SEARCH_PARAMS = [
  'query',
  'sort',
  'page',
  'size',
  'target',
] as const

const ALLOWED_SORT = new Set(['accuracy', 'latest'])
const ALLOWED_TARGET = new Set(['title', 'isbn', 'publisher', 'person'])

export function pickAllowedBookSearchParams(input: URLSearchParams) {
  const params = new URLSearchParams()
  const query = input.get('query')?.trim() ?? ''

  if (query) {
    params.set('query', query)
  }

  const sort = input.get('sort')
  if (sort && ALLOWED_SORT.has(sort)) {
    params.set('sort', sort)
  }

  const page = input.get('page')
  if (page && isBoundedInteger(page, 1, 50)) {
    params.set('page', page)
  }

  const size = input.get('size')
  if (size && isBoundedInteger(size, 1, 50)) {
    params.set('size', size)
  }

  const target = input.get('target')
  if (target && ALLOWED_TARGET.has(target)) {
    params.set('target', target)
  }

  return params
}

export function buildKakaoBookSearchUrl(input: URLSearchParams) {
  return `${KAKAO_BOOK_SEARCH_URL}?${pickAllowedBookSearchParams(input)}`
}

export async function proxyBookSearch(
  requestUrl: string,
  apiKey: string,
  fetchImpl: typeof fetch = fetch,
) {
  const url = new URL(requestUrl, 'http://localhost')
  const params = pickAllowedBookSearchParams(url.searchParams)

  if (!params.get('query')) {
    return {
      status: 400,
      contentType: 'application/json; charset=utf-8',
      body: JSON.stringify({ message: '검색어가 필요해요' }),
    }
  }

  if (!apiKey) {
    return {
      status: 500,
      contentType: 'application/json; charset=utf-8',
      body: JSON.stringify({ message: '검색 서버 설정이 필요해요' }),
    }
  }

  const response = await fetchImpl(buildKakaoBookSearchUrl(params), {
    headers: {
      Authorization: `KakaoAK ${apiKey}`,
    },
  })

  return {
    status: response.status,
    contentType:
      response.headers.get('content-type') ?? 'application/json; charset=utf-8',
    body: await response.text(),
  }
}

export function createBookSearchProxyMiddleware(
  getApiKey: () => string,
  fetchImpl: typeof fetch = fetch,
) {
  return async (
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void,
  ) => {
    const requestUrl = req.url ?? ''

    if (!requestUrl.startsWith(BOOK_SEARCH_PROXY_PATH)) {
      next()
      return
    }

    if (req.method !== 'GET') {
      res.statusCode = 405
      res.setHeader('content-type', 'application/json; charset=utf-8')
      res.end(JSON.stringify({ message: '허용되지 않은 요청이에요' }))
      return
    }

    try {
      const result = await proxyBookSearch(requestUrl, getApiKey(), fetchImpl)
      res.statusCode = result.status
      res.setHeader('content-type', result.contentType)
      res.end(result.body)
    } catch {
      res.statusCode = 502
      res.setHeader('content-type', 'application/json; charset=utf-8')
      res.end(JSON.stringify({ message: '검색 요청에 실패했어요' }))
    }
  }
}

function isBoundedInteger(value: string, min: number, max: number) {
  if (!/^\d+$/.test(value)) {
    return false
  }

  const parsed = Number(value)
  return parsed >= min && parsed <= max
}
