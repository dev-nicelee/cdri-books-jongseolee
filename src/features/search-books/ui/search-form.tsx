import {
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Button } from '@/shared/ui'
import { isBlankQuery } from '../model/search-params'
import styles from './search-form.module.css'

type SearchFormProps = {
  initialQuery?: string
  onSearch: (query: string) => void
  onFocus?: () => void
  onBlur?: () => void
  onDetailSearch?: () => void
  historySlot?: ReactNode
  detailSlot?: ReactNode
}

export function SearchForm({
  initialQuery = '',
  onSearch,
  onFocus,
  onBlur,
  onDetailSearch,
  historySlot,
  detailSlot,
}: SearchFormProps) {
  const [query, setQuery] = useState(initialQuery)
  const composingRef = useRef(false)

  const submitSearch = () => {
    const nextQuery = query.trim()
    if (isBlankQuery(nextQuery)) {
      return
    }
    onSearch(nextQuery)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (composingRef.current) {
      return
    }
    submitSearch()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && event.nativeEvent.isComposing) {
      event.preventDefault()
      composingRef.current = true
    }
  }

  return (
    <div className={styles.form}>
      <form className={styles.field} onSubmit={handleSubmit}>
        <label className={styles.srOnly} htmlFor="book-search-query">
          검색어
        </label>
        <span className={styles.icon} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20">
            <circle
              cx="11"
              cy="11"
              r="6.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <path
              d="M16 16.5 20 20.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <input
          id="book-search-query"
          className={styles.input}
          value={query}
          placeholder="검색어를 입력하세요"
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={onFocus}
          onBlur={onBlur}
          onCompositionStart={() => {
            composingRef.current = true
          }}
          onCompositionEnd={() => {
            composingRef.current = false
          }}
        />
        {historySlot}
      </form>
      <div className={styles.detail}>
        <Button type="button" variant="outline" onClick={onDetailSearch}>
          상세검색
        </Button>
        {detailSlot}
      </div>
    </div>
  )
}
