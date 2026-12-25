import { useFavorites } from '@/entities/book'
import { LoadMoreSentinel } from '@/features/load-more-books'
import { EmptyState, ErrorState, ResultCount } from '@/shared/ui'
import { BookList, type BookAccordion } from '@/widgets/book-list'
import type { BookSearchResults } from '../model/use-book-search-results'

type SearchResultsProps = {
  results: BookSearchResults
  accordion: BookAccordion
}

export function SearchResults({ results, accordion }: SearchResultsProps) {
  const favorites = useFavorites()

  switch (results.status) {
    case 'loading':
      return (
        <p className="m-0 text-center text-text" role="status">
          검색 결과를 불러오는 중이에요
        </p>
      )
    case 'error':
      return <ErrorState message="검색에 실패했어요" onRetry={results.retry} />
    case 'idle':
    case 'empty':
      return (
        <div className="flex flex-col items-stretch gap-30 max-tablet:gap-20">
          <ResultCount label="도서 검색 결과" count={results.totalCount} />
          <EmptyState message="검색된 결과가 없습니다." />
        </div>
      )
    case 'results':
      return (
        <div className="flex flex-col">
          <ResultCount label="도서 검색 결과" count={results.totalCount} />
          <BookList
            books={results.books}
            accordion={accordion}
            favorites={favorites}
          />
          <LoadMoreSentinel
            key={results.observerKey}
            enabled={results.observeEnd}
            onLoadMore={results.loadMore}
          />
          {results.nextPage === 'loading' && (
            <p className="m-0 text-center text-text" role="status">
              검색 결과를 더 불러오는 중이에요
            </p>
          )}
          {results.nextPage === 'error' && (
            <ErrorState
              message="검색 결과를 더 불러오지 못했어요"
              onRetry={results.loadMore}
            />
          )}
        </div>
      )
  }
}
