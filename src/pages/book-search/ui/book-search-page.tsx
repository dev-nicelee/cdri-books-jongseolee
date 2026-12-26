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

type SearchOutlet = BookAccordion & {
  onSearchContent: (ready: boolean) => void
  onSearchSubmitted: () => void
  resetSearchExpandedBooks: () => void
}

export function BookSearchPage() {
  const [params, setParams] = useSearchParams()
  const outlet = useOutletContext<SearchOutlet>()
  const condition = readSearchCondition(params)
  const results = useBookSearchResults(condition)

  const handleSearch = (next: SearchCondition) => {
    outlet.onSearchSubmitted()
    outlet.resetSearchExpandedBooks()
    // 검색 직후 입력한 글자가 사라지지 않도록 URL 변경을 즉시 반영한다.
    setParams(toSearchParams(next), { flushSync: true })
  }

  return (
    <section
      className="flex w-full flex-col gap-6"
      ref={(node) => {
        if (node) outlet.onSearchContent(results.status !== 'loading')
      }}
    >
      <BookSearchPanel
        initialQuery={condition?.query ?? ''}
        onSearch={handleSearch}
      />
      <SearchResults results={results} accordion={outlet} />
    </section>
  )
}
