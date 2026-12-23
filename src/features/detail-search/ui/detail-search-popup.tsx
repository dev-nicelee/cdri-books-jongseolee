import { useState, type FormEvent } from 'react'
import { Button } from '@/shared/ui'
import {
  DETAIL_SEARCH_OPTIONS,
  toBookSearchTarget,
  type DetailSearchField,
} from '../model/target'
import type { BookSearchTarget } from '@/entities/book'
import styles from './detail-search-popup.module.css'

type DetailSearchPopupProps = {
  onClose: () => void
  onSearch: (query: string, target: BookSearchTarget) => void
}

export function DetailSearchPopup({ onClose, onSearch }: DetailSearchPopupProps) {
  const [field, setField] = useState<DetailSearchField>('title')
  const [query, setQuery] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextQuery = query.trim()
    if (!nextQuery) {
      return
    }
    onSearch(nextQuery, toBookSearchTarget(field))
  }

  return (
    <div className={styles.popup} role="dialog" aria-label="상세 검색">
      <button
        type="button"
        className={styles.close}
        aria-label="상세 검색 닫기"
        onClick={onClose}
      >
        ×
      </button>
      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.row}>
          <span>검색</span>
          <select
            className={styles.select}
            value={field}
            onChange={(event) =>
              setField(event.target.value as DetailSearchField)
            }
          >
            {DETAIL_SEARCH_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.row}>
          <span className={styles.srOnly}>상세 검색어</span>
          <input
            className={styles.input}
            value={query}
            placeholder="검색어 입력"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <Button type="submit" variant="primary" fullWidth>
          검색하기
        </Button>
      </form>
    </div>
  )
}
