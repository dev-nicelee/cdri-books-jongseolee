import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Button } from '@/shared/ui'
import { isBlankQuery } from '../model/search-params'
import styles from './search-form.module.css'

type SearchFormProps = {
  initialQuery?: string
  onSearch: (query: string) => void
}

export function SearchForm({ initialQuery = '', onSearch }: SearchFormProps) {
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
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.field}>
        <span className={styles.srOnly}>검색어</span>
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
          className={styles.input}
          value={query}
          placeholder="검색어를 입력하세요"
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleKeyDown}
          onCompositionStart={() => {
            composingRef.current = true
          }}
          onCompositionEnd={() => {
            composingRef.current = false
          }}
        />
      </label>
      <Button type="button" variant="outline">
        상세검색
      </Button>
    </form>
  )
}
