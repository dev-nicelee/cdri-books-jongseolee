import { useInfiniteQuery } from '@tanstack/react-query'
import { useMachine } from '@xstate/react'
import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  BookListItem,
  bookSearchInfiniteQueryOptions,
  type BookSearchTarget,
} from '@/entities/book'
import { useFavorites } from '@/entities/favorite'
import { DetailSearchPopup } from '@/features/detail-search'
import { ToggleFavorite } from '@/features/toggle-favorite'
import {
  addSearchHistory,
  readSearchHistory,
  removeSearchHistory,
  SearchHistoryDropdown,
  writeSearchHistory,
} from '@/features/manage-search-history'
import {
  readSearchCondition,
  SearchForm,
  toDetailSearch,
  toFullSearch,
  toSearchParams,
} from '@/features/search-books'
import { searchFlowMachine } from '@/features/search-flow'
import { useLoadMoreSentinel } from '@/shared/lib'
import { EmptyState, ErrorState } from '@/shared/ui'
import styles from './book-search-page.module.css'

export function BookSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [history, setHistory] = useState(() => readSearchHistory())
  const favorites = useFavorites()
  const [flow, send] = useMachine(searchFlowMachine)
  const condition = readSearchCondition(searchParams)
  const searchQuery = useInfiniteQuery({
    ...bookSearchInfiniteQueryOptions({
      query: condition?.query ?? '',
      target: condition?.target,
    }),
    enabled: Boolean(condition),
  })
  const books = searchQuery.data?.pages.flatMap((page) => page.books) ?? []
  const totalCount = searchQuery.data?.pages[0]?.totalCount ?? 0
  const loadingMoreRef = useRef(false)
  const canLoadMore = Boolean(
    condition &&
      searchQuery.hasNextPage &&
      !searchQuery.isFetchingNextPage &&
      !searchQuery.isPending,
  )
  const sentinelRef = useLoadMoreSentinel(() => {
    if (
      loadingMoreRef.current ||
      !searchQuery.hasNextPage ||
      searchQuery.isFetchingNextPage
    ) {
      return
    }
    loadingMoreRef.current = true
    void searchQuery.fetchNextPage().finally(() => {
      loadingMoreRef.current = false
    })
  }, canLoadMore)

  const runSearch = (query: string, target?: BookSearchTarget) => {
    const nextHistory = addSearchHistory(history, query)
    setHistory(nextHistory)
    writeSearchHistory(nextHistory)
    send({ type: target ? 'DETAIL_SEARCH' : 'FULL_SEARCH' })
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
    <section className={styles.page}>
      <h1 className={styles.title}>도서 검색</h1>
      <SearchForm
        key={condition?.query ?? ''}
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
      {condition && searchQuery.isPending ? (
        <p className={styles.status} role="status">
          검색 결과를 불러오는 중이에요
        </p>
      ) : null}
      {condition && searchQuery.isError ? (
        <ErrorState
          message="검색에 실패했어요"
          onRetry={() => {
            void searchQuery.refetch()
          }}
        />
      ) : null}
      {condition && searchQuery.data && books.length === 0 ? (
        <EmptyState message="검색된 결과가 없습니다." />
      ) : null}
      {condition && books.length > 0 ? (
        <div className={styles.results}>
          <p className={styles.count} aria-live="polite">
            도서 검색 결과{' '}
            <span className={styles.countValue}>총 {totalCount}건</span>
          </p>
          <div>
            {books.map((book) => (
              <BookListItem
                key={book.id}
                book={book}
                favoriteSlot={
                  <ToggleFavorite
                    pressed={favorites.isFavorite(book)}
                    title={book.title}
                    onToggle={() => favorites.toggle(book)}
                  />
                }
              />
            ))}
          </div>
          {searchQuery.hasNextPage ? (
            <div ref={sentinelRef} className={styles.sentinel} aria-hidden="true" />
          ) : null}
          {searchQuery.isFetchingNextPage ? (
            <p className={styles.status} role="status">
              검색 결과를 더 불러오는 중이에요
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
