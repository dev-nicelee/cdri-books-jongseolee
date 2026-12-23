import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { BookListItem, bookSearchQueryOptions } from '@/entities/book'
import {
  readSearchCondition,
  SearchForm,
  toSearchParams,
} from '@/features/search-books'
import styles from './book-search-page.module.css'

export function BookSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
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

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>도서 검색</h1>
      <SearchForm
        key={condition?.query ?? ''}
        initialQuery={condition?.query ?? ''}
        onSearch={(query) => {
          setSearchParams(toSearchParams({ query }))
        }}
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
