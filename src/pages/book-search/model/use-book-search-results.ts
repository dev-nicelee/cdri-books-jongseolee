import { useInfiniteQuery } from '@tanstack/react-query'
import {
  BOOK_SEARCH_PAGE_SIZE,
  bookSearchInfiniteQueryOptions,
  type Book,
} from '@/entities/book'
import { isDetailSearch, type SearchCondition } from '@/features/search-books'

export type BookSearchResults =
  | { status: 'idle'; totalCount: 0 }
  | { status: 'loading' }
  | { status: 'error'; retry: () => void }
  | { status: 'empty'; totalCount: number }
  | {
      status: 'results'
      books: Book[]
      totalCount: number
      observerKey: string
      observeEnd: boolean
      loadMore: () => void
      nextPage: 'idle' | 'loading' | 'error'
    }

export function useBookSearchResults(
  condition: SearchCondition | null,
): BookSearchResults {
  const query = useInfiniteQuery({
    ...bookSearchInfiniteQueryOptions({
      query: condition?.query ?? '',
      ...(isDetailSearch(condition) ? { target: condition.target } : {}),
    }),
    enabled: Boolean(condition),
  })

  if (!condition) return { status: 'idle', totalCount: 0 }
  if (query.isPending) return { status: 'loading' }
  if (!query.data) {
    return { status: 'error', retry: () => void query.refetch() }
  }

  const totalCount = query.data.pages[0]?.totalCount ?? 0
  const books = query.data.pages.flatMap((page) =>
    page.books.slice(0, BOOK_SEARCH_PAGE_SIZE),
  )
  if (books.length === 0) return { status: 'empty', totalCount }

  // 갱신 중에는 관찰을 멈추고, 성공·실패 직후 같은 위치의 하단도 다시 감지한다.
  const canLoadMore = query.hasNextPage && !query.isFetching

  return {
    status: 'results',
    books,
    totalCount,
    observerKey: `${query.dataUpdatedAt}-${query.errorUpdatedAt}`,
    observeEnd: canLoadMore && !query.isFetchNextPageError,
    loadMore: () => {
      if (canLoadMore) void query.fetchNextPage({ cancelRefetch: false })
    },
    nextPage: query.isFetchingNextPage
      ? 'loading'
      : query.isFetchNextPageError
        ? 'error'
        : 'idle',
  }
}
