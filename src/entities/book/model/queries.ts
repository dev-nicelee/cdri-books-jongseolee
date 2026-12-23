import { searchBooks } from '../api/search-books'
import type { BookSearchParams } from './types'

export const BOOK_SEARCH_STALE_TIME_MS = 60_000

export const bookQueryKeys = {
  all: ['books'] as const,
  search: (params: BookSearchParams) =>
    [...bookQueryKeys.all, 'search', params] as const,
}

export function bookSearchQueryOptions(params: BookSearchParams) {
  return {
    queryKey: bookQueryKeys.search(params),
    queryFn: ({ signal }: { signal: AbortSignal }) => searchBooks(params, signal),
    staleTime: BOOK_SEARCH_STALE_TIME_MS,
    refetchOnWindowFocus: false,
  }
}
