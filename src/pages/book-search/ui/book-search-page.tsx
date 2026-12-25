import { useInfiniteQuery } from '@tanstack/react-query'
import { useMachine } from '@xstate/react'
import { memo, useRef, useState } from 'react'
import { useLocation, useOutletContext, useSearchParams } from 'react-router-dom'
import {
  BOOK_SEARCH_PAGE_SIZE,
  BookListItem,
  bookSearchInfiniteQueryOptions,
  useFavorites,
  type Book,
  type BookSearchTarget,
} from '@/entities/book'
import { DetailSearchPopup } from '@/features/detail-search'
import { LoadMoreSentinel } from '@/features/load-more-books'
import { ToggleFavorite } from '@/features/toggle-favorite'
import {
  addSearchHistory,
  readSearchHistory,
  removeSearchHistory,
  SearchHistoryDropdown,
  writeSearchHistory,
} from '@/features/manage-search-history'
import {
  isDetailSearch,
  readSearchCondition,
  SearchForm,
  toDetailSearch,
  toFullSearch,
  toSearchParams,
} from '@/features/search-books'
import { searchFlowMachine } from '@/features/search-flow'
import { EmptyState, ErrorState, ResultCount } from '@/shared/ui'

type BookAccordionOutletContext = {
  isBookExpanded: (bookId: string) => boolean
  toggleBookExpanded: (bookId: string) => void
  resetSearchExpandedBooks: () => void
}

type SearchBookRowProps = {
  book: Book
  expanded: boolean
  favorite: boolean
  onToggleExpand: (bookId: string) => void
  onToggleFavorite: (book: Book) => void
}

const SearchBookRow = memo(function SearchBookRow({
  book,
  expanded,
  favorite,
  onToggleExpand,
  onToggleFavorite,
}: SearchBookRowProps) {
  return (
    <BookListItem
      book={book}
      expanded={expanded}
      onToggle={() => onToggleExpand(book.id)}
      favoriteSlot={
        <ToggleFavorite
          pressed={favorite}
          title={book.title}
          onToggle={() => onToggleFavorite(book)}
        />
      }
    />
  )
})

export function BookSearchPage() {
  // 검색어와 조건이 같아도 다시 제출하면 새 방문 기록에서 입력을 시작한다.
  const { key: searchEntryKey } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [history, setHistory] = useState(() => readSearchHistory())
  const favorites = useFavorites()
  const [flow, send] = useMachine(searchFlowMachine)
  const accordion = useOutletContext<BookAccordionOutletContext>()
  const condition = readSearchCondition(searchParams)
  const searchQuery = useInfiniteQuery({
    ...bookSearchInfiniteQueryOptions({
      query: condition?.query ?? '',
      ...(condition && isDetailSearch(condition)
        ? { target: condition.target }
        : {}),
    }),
    enabled: Boolean(condition),
  })
  const books =
    searchQuery.data?.pages.flatMap((page) =>
      page.books.slice(0, BOOK_SEARCH_PAGE_SIZE),
    ) ?? []
  const totalCount = searchQuery.data?.pages[0]?.totalCount ?? 0
  const isInitialError = Boolean(condition && searchQuery.isError && !searchQuery.data)
  const loadingMoreRef = useRef(false)
  const canLoadMore = Boolean(
    condition &&
      searchQuery.hasNextPage &&
      !searchQuery.isFetchingNextPage &&
      !searchQuery.isFetchNextPageError,
  )
  const showEmpty =
    (!condition || (searchQuery.data && books.length === 0)) &&
    !(condition && (searchQuery.isPending || isInitialError))
  const searchState = !condition
    ? 'idle'
    : searchQuery.isPending
      ? 'loading'
      : isInitialError
        ? 'error'
        : showEmpty
          ? 'empty'
          : 'results'

  const loadMore = () => {
    if (
      loadingMoreRef.current ||
      !searchQuery.hasNextPage ||
      searchQuery.isFetchingNextPage ||
      searchQuery.isFetchNextPageError
    ) {
      return
    }

    loadingMoreRef.current = true
    void searchQuery.fetchNextPage({ cancelRefetch: false }).finally(() => {
      loadingMoreRef.current = false
    })
  }

  const runSearch = (query: string, target?: BookSearchTarget) => {
    const nextHistory = addSearchHistory(history, query)
    setHistory(nextHistory)
    writeSearchHistory(nextHistory)
    send({ type: target ? 'DETAIL_SEARCH' : 'FULL_SEARCH' })
    accordion.resetSearchExpandedBooks()
    setSearchParams(
      toSearchParams(target ? toDetailSearch(query, target) : toFullSearch(query)),
    )
  }

  const closePopup = () => {
    send({ type: 'CLOSE_POPUP' })
    queueMicrotask(() => {
      document.getElementById('detail-search-button')?.focus()
    })
  }

  return (
    <section
      className="flex w-full flex-col gap-[var(--space-24)]"
      data-search-state={searchState}
    >
      <div className="flex min-h-[102.9px] w-[568px] max-w-full flex-col gap-[28.9px] max-[768px]:min-h-0 max-[768px]:w-full max-[768px]:gap-[var(--space-16)]">
        <h1 className="m-0 text-left text-[length:var(--font-title2-size)] font-[number:var(--font-title2-weight)] leading-[var(--font-title2-line)] text-heading">
          도서 검색
        </h1>
        <SearchForm
          key={searchEntryKey}
          initialQuery={condition?.query ?? ''}
          onSearch={runSearch}
          onFocus={() => send({ type: 'FOCUS' })}
          onBlur={() => send({ type: 'BLUR' })}
          onDetailSearch={() => {
            if (flow.matches('popup')) {
              closePopup()
              return
            }
            send({ type: 'OPEN_POPUP' })
          }}
          detailSlot={
            flow.matches('popup') ? (
              <DetailSearchPopup onClose={closePopup} onSearch={runSearch} />
            ) : null
          }
          historySlot={
            flow.matches('history') ? (
              <SearchHistoryDropdown
                items={history}
                onSelect={runSearch}
                onEscape={() => send({ type: 'BLUR' })}
                onRemove={(query) => {
                  const nextHistory = removeSearchHistory(history, query)
                  setHistory(nextHistory)
                  writeSearchHistory(nextHistory)
                }}
              />
            ) : null
          }
        />
      </div>
      {condition && searchQuery.isPending ? (
        <p className="m-0 text-center text-text" role="status">
          검색 결과를 불러오는 중이에요
        </p>
      ) : null}
      {isInitialError ? (
        <ErrorState
          message="검색에 실패했어요"
          onRetry={() => {
            void searchQuery.refetch()
          }}
        />
      ) : null}
      {showEmpty ? (
        <div className="flex flex-col items-stretch gap-[120px] [&>:last-child]:self-center">
          <ResultCount label="도서 검색 결과" count={condition ? totalCount : 0} />
          <EmptyState message="검색된 결과가 없습니다." />
        </div>
      ) : null}
      {condition && books.length > 0 ? (
        <div className="flex flex-col">
          <ResultCount label="도서 검색 결과" count={totalCount} />
          <div className="mt-[36px]">
            {books.map((book) => (
              <SearchBookRow
                key={book.id}
                book={book}
                expanded={accordion.isBookExpanded(book.id)}
                favorite={favorites.isFavorite(book)}
                onToggleExpand={accordion.toggleBookExpanded}
                onToggleFavorite={favorites.toggle}
              />
            ))}
          </div>
          <LoadMoreSentinel
            key={books.length}
            enabled={canLoadMore}
            onLoadMore={loadMore}
          />
          {searchQuery.isFetchingNextPage ? (
            <p className="m-0 text-center text-text" role="status">
              검색 결과를 더 불러오는 중이에요
            </p>
          ) : null}
          {searchQuery.isFetchNextPageError ? (
            <ErrorState
              message="검색 결과를 더 불러오지 못했어요"
              onRetry={() => {
                void searchQuery.fetchNextPage({ cancelRefetch: false })
              }}
            />
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
