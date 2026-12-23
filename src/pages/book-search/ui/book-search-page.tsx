import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  BookListItem,
  bookSearchQueryOptions,
  type BookSearchTarget,
} from '@/entities/book'
import { DetailSearchPopup } from '@/features/detail-search'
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
import styles from './book-search-page.module.css'

export function BookSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [history, setHistory] = useState(() => readSearchHistory())
  const [historyOpen, setHistoryOpen] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const condition = readSearchCondition(searchParams)
  const searchQuery = useQuery({
    ...bookSearchQueryOptions({
      query: condition?.query ?? '',
      page: 1,
      size: 10,
      target: condition?.target,
    }),
    enabled: Boolean(condition),
  })

  const runSearch = (query: string, target?: BookSearchTarget) => {
    const nextHistory = addSearchHistory(history, query)
    setHistory(nextHistory)
    writeSearchHistory(nextHistory)
    setHistoryOpen(false)
    setDetailOpen(false)
    setSearchParams(
      toSearchParams(target ? toDetailSearch(query, target) : toFullSearch(query)),
    )
  }

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>도서 검색</h1>
      <SearchForm
        key={condition?.query ?? ''}
        initialQuery={condition?.query ?? ''}
        onSearch={runSearch}
        onFocus={() => setHistoryOpen(true)}
        onBlur={() => setHistoryOpen(false)}
        onDetailSearch={() => setDetailOpen((open) => !open)}
        detailSlot={
          detailOpen ? (
            <DetailSearchPopup
              onClose={() => setDetailOpen(false)}
              onSearch={runSearch}
            />
          ) : null
        }
        historySlot={
          historyOpen ? (
            <SearchHistoryDropdown
              items={history}
              onSelect={runSearch}
              onRemove={(query) => {
                const nextHistory = removeSearchHistory(history, query)
                setHistory(nextHistory)
                writeSearchHistory(nextHistory)
              }}
            />
          ) : null
        }
      />
      {condition && searchQuery.data ? (
        <div className={styles.results}>
          <p className={styles.count}>
            도서 검색 결과{' '}
            <span className={styles.countValue}>
              총 {searchQuery.data.totalCount}건
            </span>
          </p>
          <div>
            {searchQuery.data.books.slice(0, 10).map((book) => (
              <BookListItem key={book.id} book={book} />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  )
}
