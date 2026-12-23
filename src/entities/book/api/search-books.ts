import { BOOK_SEARCH_PATH } from '@/shared/config'
import { getJson } from '@/shared/api'
import { normalizeBook } from '../lib/normalize-book'
import type { BookSearchParams, BookSearchResult } from '../model/types'
import { parseKakaoBookSearchResponse } from './parse-kakao-book-search'

const DEFAULT_PAGE = 1
const DEFAULT_SIZE = 10

export function buildBookSearchQuery(params: BookSearchParams) {
  const search = new URLSearchParams()
  search.set('query', params.query)
  search.set('page', String(params.page ?? DEFAULT_PAGE))
  search.set('size', String(params.size ?? DEFAULT_SIZE))

  if (params.sort) {
    search.set('sort', params.sort)
  }

  if (params.target) {
    search.set('target', params.target)
  }

  return search
}

export async function searchBooks(
  params: BookSearchParams,
  signal?: AbortSignal,
): Promise<BookSearchResult> {
  const query = params.query.trim()

  if (!query) {
    return { books: [], totalCount: 0, pageableCount: 0, isEnd: true }
  }

  const data = parseKakaoBookSearchResponse(
    await getJson(
      `${BOOK_SEARCH_PATH}?${buildBookSearchQuery({ ...params, query })}`,
      signal,
    ),
  )

  return {
    books: data.documents.map(normalizeBook),
    totalCount: data.meta.total_count,
    pageableCount: data.meta.pageable_count,
    isEnd: data.meta.is_end,
  }
}
