import { normalizeBook } from '../lib/normalize-book'
import type {
  BookSearchParams,
  BookSearchResult,
  KakaoBookSearchResponse,
} from '../model/types'

const PAGE_SIZE = 10

export function buildBookSearchQuery(params: BookSearchParams) {
  const search = new URLSearchParams()
  search.set('query', params.query)
  search.set('page', '1')
  search.set('size', String(PAGE_SIZE))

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
    return { books: [], totalCount: 0, isEnd: true }
  }

  const response = await fetch(`/api/books?${buildBookSearchQuery({ ...params, query })}`, {
    signal,
  })

  if (!response.ok) {
    throw new Error('도서 검색에 실패했어요')
  }

  const data = (await response.json()) as KakaoBookSearchResponse

  return {
    books: data.documents.map(normalizeBook),
    totalCount: data.meta.total_count,
    isEnd: data.meta.is_end,
  }
}
