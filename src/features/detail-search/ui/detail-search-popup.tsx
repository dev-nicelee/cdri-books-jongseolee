import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button } from '@/shared/ui'
import {
  DETAIL_SEARCH_OPTIONS,
  isDetailSearchField,
  toBookSearchTarget,
  type DetailSearchField,
} from '../model/target'
import type { BookSearchTarget } from '@/entities/book'
import styles from './detail-search-popup.module.css'

type DetailSearchPopupProps = {
  onClose: () => void
  onSearch: (query: string, target: BookSearchTarget) => void
}

function getFocusable(dialog: HTMLElement) {
  return [
    ...dialog.querySelectorAll<HTMLElement>(
      'button, select, input, [href], [tabindex]:not([tabindex="-1"])',
    ),
  ].filter((element) => !element.hasAttribute('disabled'))
}

export function DetailSearchPopup({ onClose, onSearch }: DetailSearchPopupProps) {
  const [field, setField] = useState<DetailSearchField>('title')
  const [query, setQuery] = useState('')
  const dialogRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    inputRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      const dialog = dialogRef.current
      if (!dialog) {
        return
      }

      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab') {
        return
      }

      const focusable = getFocusable(dialog)
      if (focusable.length === 0) {
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement

      if (!first || !last) {
        return
      }

      if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
        return
      }

      if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextQuery = query.trim()
    if (!nextQuery) {
      return
    }
    onSearch(nextQuery, toBookSearchTarget(field))
  }

  return (
    <div
      ref={dialogRef}
      id="detail-search-dialog"
      className={styles.popup}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-search-title"
    >
      <h2 id="detail-search-title" className={styles.srOnly}>
        상세 검색
      </h2>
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
            onChange={(event) => {
              const nextField = event.target.value
              if (isDetailSearchField(nextField)) {
                setField(nextField)
              }
            }}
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
            ref={inputRef}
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
