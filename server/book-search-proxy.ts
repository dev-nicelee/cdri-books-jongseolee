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
const JSON_CONTENT_TYPE = 'application/json; charset=utf-8'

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

export function isBookSearchProxyPath(pathname: string) {
  return (
    pathname === BOOK_SEARCH_PROXY_PATH ||
    pathname.startsWith(`${BOOK_SEARCH_PROXY_PATH}/`)
  )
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
      contentType: JSON_CONTENT_TYPE,
      body: JSON.stringify({ message: '검색어가 필요해요' }),
    }
  }

  if (!apiKey) {
    return {
      status: 500,
      contentType: JSON_CONTENT_TYPE,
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
    contentType: response.headers.get('content-type') ?? JSON_CONTENT_TYPE,
    body: await response.text(),
  }
}

export async function handleBookSearchRequest(
  request: Request,
  apiKey: string,
  fetchImpl: typeof fetch = fetch,
) {
  if (request.method !== 'GET') {
    return jsonResponse(405, '허용되지 않은 요청이에요')
  }

  try {
    const result = await proxyBookSearch(request.url, apiKey, fetchImpl)
    return new Response(result.body, {
      status: result.status,
      headers: { 'content-type': result.contentType },
    })
  } catch {
    return jsonResponse(502, '검색 요청에 실패했어요')
  }
}

function jsonResponse(status: number, message: string) {
  return new Response(JSON.stringify({ message }), {
    status,
    headers: { 'content-type': JSON_CONTENT_TYPE },
  })
}

function isBoundedInteger(value: string, min: number, max: number) {
  if (!/^\d+$/.test(value)) {
    return false
  }

  const parsed = Number(value)
  return parsed >= min && parsed <= max
}
