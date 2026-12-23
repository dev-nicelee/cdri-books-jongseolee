import { searchBooks } from '../api/search-books'
import type { BookSearchParams, BookSearchResult, BookSearchTarget } from './types'

export const BOOK_SEARCH_STALE_TIME_MS = 60_000
export const BOOK_SEARCH_PAGE_SIZE = 10
export const BOOK_SEARCH_MAX_PAGE = 50

export type BookSearchCondition = {
  query: string
  target?: BookSearchTarget
}

export const bookQueryKeys = {
  all: ['books'] as const,
  search: (params: BookSearchParams) =>
    [...bookQueryKeys.all, 'search', params] as const,
  searchInfinite: (params: BookSearchCondition) =>
    [...bookQueryKeys.all, 'search-infinite', params] as const,
}

export function bookSearchQueryOptions(params: BookSearchParams) {
  return {
    queryKey: bookQueryKeys.search(params),
    queryFn: ({ signal }: { signal: AbortSignal }) => searchBooks(params, signal),
    staleTime: BOOK_SEARCH_STALE_TIME_MS,
    refetchOnWindowFocus: false,
  }
}

export function getNextBookSearchPage(
  lastPage: BookSearchResult,
  lastPageParam: number,
) {
  if (
    lastPage.isEnd ||
    lastPage.books.length === 0 ||
    lastPageParam >= BOOK_SEARCH_MAX_PAGE
  ) {
    return undefined
  }

  return lastPageParam + 1
}

export function bookSearchInfiniteQueryOptions(params: BookSearchCondition) {
  return {
    queryKey: bookQueryKeys.searchInfinite(params),
    queryFn: ({
      pageParam,
      signal,
    }: {
      pageParam: number
      signal: AbortSignal
    }) =>
      searchBooks(
        { ...params, page: pageParam, size: BOOK_SEARCH_PAGE_SIZE },
        signal,
      ),
    initialPageParam: 1,
    getNextPageParam: (
      lastPage: BookSearchResult,
      _pages: BookSearchResult[],
      lastPageParam: number,
    ) => getNextBookSearchPage(lastPage, lastPageParam),
    staleTime: BOOK_SEARCH_STALE_TIME_MS,
    refetchOnWindowFocus: false,
  }
}
