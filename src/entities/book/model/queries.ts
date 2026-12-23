import { searchBooks } from '../api/search-books'
import type { BookSearchParams } from './types'

export const bookQueryKeys = {
  all: ['books'] as const,
  search: (params: BookSearchParams) =>
    [...bookQueryKeys.all, 'search', params] as const,
}

export function bookSearchQueryOptions(params: BookSearchParams) {
  return {
    queryKey: bookQueryKeys.search(params),
    queryFn: ({ signal }: { signal: AbortSignal }) => searchBooks(params, signal),
  }
}
