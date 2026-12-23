import { useQuery } from '@tanstack/react-query'
import { useMachine } from '@xstate/react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  BookListItem,
  bookSearchQueryOptions,
  useFavorites,
  type BookSearchParams,
  type BookSearchTarget,
} from '@/entities/book'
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
  isDetailSearch,
  readSearchCondition,
  SearchForm,
  toDetailSearch,
  toFullSearch,
  toSearchParams,
} from '@/features/search-books'
import { searchFlowMachine } from '@/features/search-flow'
import { EmptyState, ErrorState } from '@/shared/ui'
import styles from './book-search-page.module.css'

export function BookSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [history, setHistory] = useState(() => readSearchHistory())
  const favorites = useFavorites()
  const [flow, send] = useMachine(searchFlowMachine)
  const condition = readSearchCondition(searchParams)
  const searchParamsForQuery: BookSearchParams = isDetailSearch(condition)
    ? {
        query: condition.query,
        page: 1,
        size: 10,
        target: condition.target,
      }
    : {
        query: condition?.query ?? '',
        page: 1,
        size: 10,
      }
  const searchQuery = useQuery({
    ...bookSearchQueryOptions(searchParamsForQuery),
    enabled: Boolean(condition),
  })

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
      <div className={styles.searchBox}>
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
      </div>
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
      {(!condition ||
        (searchQuery.data && searchQuery.data.books.length === 0)) &&
      !(condition && (searchQuery.isPending || searchQuery.isError)) ? (
        <div className={styles.emptyResults}>
          <p className={styles.count} aria-live="polite">
            도서 검색 결과{' '}
            <span className={styles.countValue}>
              총 {condition ? (searchQuery.data?.totalCount ?? 0) : 0}건
            </span>
          </p>
          <EmptyState message="검색된 결과가 없습니다." />
        </div>
      ) : null}
      {condition && searchQuery.data && searchQuery.data.books.length > 0 ? (
        <div className={styles.results}>
          <p className={styles.count} aria-live="polite">
            도서 검색 결과{' '}
            <span className={styles.countValue}>
              총 {searchQuery.data.totalCount}건
            </span>
          </p>
          <div>
            {searchQuery.data.books.slice(0, 10).map((book) => (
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
        </div>
      ) : null}
    </section>
  )
}
