import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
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

function getFocusable(dialog: HTMLElement) {
  return [
    ...dialog.querySelectorAll<HTMLElement>(
      'button, input, [href], [tabindex]:not([tabindex="-1"])',
    ),
  ].filter((element) => !element.hasAttribute('disabled'))
}

export function DetailSearchPopup({ onClose, onSearch }: DetailSearchPopupProps) {
  const [field, setField] = useState<DetailSearchField>('title')
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const selectedLabel =
    DETAIL_SEARCH_OPTIONS.find((option) => option.value === field)?.label ?? '제목'
  const choices = DETAIL_SEARCH_OPTIONS.filter((option) => option.value !== field)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextQuery = query.trim()
    if (!nextQuery) {
      return
    }
    onSearch(nextQuery, toBookSearchTarget(field))
  }

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      if (menuOpen) {
        setMenuOpen(false)
        return
      }
      onClose()
      return
    }

    if (event.key !== 'Tab') {
      return
    }

    const dialog = dialogRef.current
    if (!dialog) {
      return
    }

    const focusable = getFocusable(dialog)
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

  return (
    <div
      ref={dialogRef}
      id="detail-search-dialog"
      className={styles.popup}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-search-title"
      onKeyDown={handleDialogKeyDown}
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
        <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
          <path
            d="M5 5 15 15M15 5 5 15"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </button>
      <form
        className={menuOpen ? `${styles.form} ${styles.formMenuOpen}` : styles.form}
        onSubmit={handleSubmit}
      >
        <div className={styles.row}>
          <div
            className={styles.filter}
            onBlur={(event) => {
              const next = event.relatedTarget
              if (next instanceof Node && event.currentTarget.contains(next)) {
                return
              }
              setMenuOpen(false)
            }}
          >
            <button
              type="button"
              className={styles.select}
              role="combobox"
              aria-label="검색 조건"
              aria-expanded={menuOpen}
              aria-controls="detail-search-options"
              aria-haspopup="listbox"
              onClick={() => setMenuOpen((open) => !open)}
              onKeyDown={(event) => {
                if (
                  event.key === 'ArrowDown' ||
                  event.key === 'Enter' ||
                  event.key === ' '
                ) {
                  event.preventDefault()
                  setMenuOpen(true)
                }
              }}
            >
              <span>{selectedLabel}</span>
              <svg
                className={styles.chevron}
                viewBox="0 0 20 20"
                width="20"
                height="20"
                aria-hidden="true"
              >
                <path
                  d="M4.75 7.5 10 12.5 15.25 7.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            {menuOpen ? (
              <ul
                id="detail-search-options"
                className={styles.drop}
                role="listbox"
                aria-label="검색 조건"
              >
                {choices.map((option) => (
                  <li key={option.value} role="presentation">
                    <button
                      type="button"
                      className={styles.option}
                      role="option"
                      aria-selected="false"
                      onClick={() => {
                        setField(option.value)
                        setMenuOpen(false)
                      }}
                    >
                      {option.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <label className={styles.inputWrap}>
            <span className={styles.srOnly}>상세 검색어</span>
            <input
              className={styles.input}
              value={query}
              placeholder="검색어 입력"
              autoFocus
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        </div>
        <Button
          type="submit"
          variant="primary"
          className={styles.submit ?? ''}
        >
          검색하기
        </Button>
      </form>
    </div>
  )
}
