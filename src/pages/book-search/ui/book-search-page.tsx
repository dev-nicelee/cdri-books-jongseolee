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
    // 새 URL에서 이전 방문의 입력란이 다음 검색어를 받은 뒤 교체되지 않도록 한다.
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
