import { useOutletContext, useSearchParams } from 'react-router-dom'
import {
  readSearchCondition,
  toSearchParams,
  type SearchCondition,
} from '@/features/search-books'
import type { BookAccordion } from '@/widgets/book-list'
import { BookSearchPanel } from '@/widgets/book-search-panel'
import { useBookSearchResults } from '../model/use-book-search-results'
import { SearchResults } from './search-results'

type SearchAccordion = BookAccordion & {
  resetSearchExpandedBooks: () => void
}

export function BookSearchPage() {
  const [params, setParams] = useSearchParams()
  const accordion = useOutletContext<SearchAccordion>()
  const condition = readSearchCondition(params)
  const results = useBookSearchResults(condition)

  const handleSearch = (next: SearchCondition) => {
    accordion.resetSearchExpandedBooks()
    setParams(toSearchParams(next))
  }

  return (
    <section
      className="flex w-full flex-col gap-6"
      data-search-state={results.status}
    >
      <BookSearchPanel
        initialQuery={condition?.query ?? ''}
        onSearch={handleSearch}
      />
      <SearchResults results={results} accordion={accordion} />
    </section>
  )
}
